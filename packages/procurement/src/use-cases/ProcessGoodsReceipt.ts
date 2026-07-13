import { ISupplierRepository } from '../repositories/ISupplierRepository';
import { ISupplierAccountingRepository } from '../repositories/ISupplierAccountingRepository';
import { IPurchaseOrderRepository } from '../repositories/IPurchaseOrderRepository';
import { IGoodsReceiptNoteRepository } from '../repositories/IGoodsReceiptNoteRepository';
import { GoodsReceiptNote } from '../domain/GoodsReceiptNote';
import { SupplierAccountingEntry, SupplierReferenceType } from '../domain/SupplierAccountingEntry';
import { ProcurementPolicies } from '../domain/ProcurementPolicies';
import { Quantity, IClock, IUnitOfWork, EventBus, IIdGenerator } from '@app/platform';
import { Money } from '@app/shared';
import { PurchaseOrder } from '../domain/PurchaseOrder';
import { IGoodsInspectionPolicy } from '../services/IGoodsInspectionPolicy';
import { SupplierCreated, GoodsReceiptCompleted } from '../events/ProcurementEvents';
import { SupplierNotFoundException, PurchaseOrderNotFoundException } from '../domain/Exceptions';
import { IntegrationEventBus } from '@app/integration';
import { GoodsReceiptMapper } from '../integration/GoodsReceiptMapper';

export interface ProcessGoodsReceiptCommand {
  readonly documentId: string;
  readonly tenantId: string;
  readonly businessId: string;
  readonly documentNumber: string;
  readonly supplierId: string;
  readonly purchaseOrderId: string | null;
  readonly performedBy: string;
  readonly notes?: string;
  readonly items: Array<{
    readonly productId: string;
    readonly quantity: number;
    readonly unitCost: number;
    readonly poLineId: string | null;
    readonly locationId: string; // Target storage warehouse
  }>;
}

// 1. GoodsReceiptFactory
export class GoodsReceiptFactory {
  public static create(
    command: ProcessGoodsReceiptCommand,
    idGenerator: IIdGenerator,
    now: number
  ): GoodsReceiptNote {
    const grnCreatedEventId = idGenerator.generateUuid();
    const grn = GoodsReceiptNote.create(
      command.documentId,
      command.tenantId,
      command.businessId,
      command.supplierId,
      command.documentNumber,
      command.purchaseOrderId,
      command.performedBy,
      grnCreatedEventId,
      now
    );

    for (const item of command.items) {
      const qty = Quantity.fromDecimal(item.quantity, 'pcs', 0);
      const cost = Money.fromDecimal(item.unitCost, 'INR');
      const grnLineId = idGenerator.generateUuid();
      const grnLineAddedEventId = idGenerator.generateUuid();
      grn.addLine(grnLineId, item.productId, qty, cost, item.poLineId, grnLineAddedEventId);
    }
    return grn;
  }
}

// 2. PurchaseOrderReceiptService
export class PurchaseOrderReceiptService {
  constructor(
    private readonly poRepo: IPurchaseOrderRepository,
    private readonly idGenerator: IIdGenerator
  ) {}

  public async processReceipt(
    poId: string,
    items: Array<{ productId: string; quantity: number }>,
    tx?: any
  ): Promise<void> {
    const po = await this.poRepo.findById(poId);
    if (!po) throw new PurchaseOrderNotFoundException(poId);

    const validationList = items.map(i => ({
      productId: i.productId,
      quantity: Quantity.fromDecimal(i.quantity, 'pcs', 0)
    }));
    ProcurementPolicies.validateReceiptAgainstPO(po, validationList);

    const updates = items.map(i => ({
      productId: i.productId,
      quantity: Quantity.fromDecimal(i.quantity, 'pcs', 0)
    }));
    const poReceiptEventId = this.idGenerator.generateUuid();
    po.recordReceipt(updates, poReceiptEventId);
    await this.poRepo.save(po, undefined, tx);
  }
}

// 3. SupplierAccountingService
export class SupplierAccountingService {
  constructor(
    private readonly supplierRepo: ISupplierRepository,
    private readonly supplierAccountingRepo: ISupplierAccountingRepository,
    private readonly idGenerator: IIdGenerator
  ) {}

  public async recordGoodsReceiptLiability(
    supplierId: string,
    grnId: string,
    grnDocNum: string,
    tenantId: string,
    amount: Money,
    now: number,
    tx?: any
  ): Promise<void> {
    const supplier = await this.supplierRepo.findById(supplierId);
    if (!supplier) throw new SupplierNotFoundException(supplierId);

    const supplierEventId = this.idGenerator.generateUuid();
    supplier.recordLiability(grnId, amount, supplierEventId, now);
    await this.supplierRepo.save(supplier, undefined, tx);

    const supplierAccountingId = this.idGenerator.generateUuid();
    const entry = new SupplierAccountingEntry(supplierAccountingId, {
      id: supplierAccountingId,
      tenantId,
      supplierId,
      type: 'INVOICE',
      amount,
      referenceType: SupplierReferenceType.GRN,
      referenceId: grnId,
      reason: `Purchase Receipt invoice: ${grnDocNum}`,
      occurredAt: now
    });
    await this.supplierAccountingRepo.save(entry, undefined, tx);
  }
}

// 4. GoodsReceiptApplicationService
export class GoodsReceiptApplicationService {
  constructor(
    private readonly supplierRepo: ISupplierRepository,
    private readonly supplierAccountingRepo: ISupplierAccountingRepository,
    private readonly poRepo: IPurchaseOrderRepository,
    private readonly grnRepo: IGoodsReceiptNoteRepository,
    private readonly inspectionPolicy: IGoodsInspectionPolicy,
    private readonly eventBus: EventBus,
    private readonly integrationEventBus: IntegrationEventBus,
    private readonly idGenerator: IIdGenerator,
    private readonly clock: IClock,
    private readonly uow: IUnitOfWork,
    private readonly poReceiptService: PurchaseOrderReceiptService,
    private readonly supplierAccountingService: SupplierAccountingService
  ) {}

  public async processReceipt(command: ProcessGoodsReceiptCommand): Promise<void> {
    const now = this.clock.currentTime().getTime();

    // Pre-validation checks (outside transaction)
    const supplier = await this.supplierRepo.findById(command.supplierId);
    if (!supplier) throw new SupplierNotFoundException(command.supplierId);

    if (command.purchaseOrderId) {
      const po = await this.poRepo.findById(command.purchaseOrderId);
      if (!po) throw new PurchaseOrderNotFoundException(command.purchaseOrderId);
      
      const validationList = command.items.map(i => ({
        productId: i.productId,
        quantity: Quantity.fromDecimal(i.quantity, 'pcs', 0)
      }));
      ProcurementPolicies.validateReceiptAgainstPO(po, validationList);
    }

    let completionEvent: GoodsReceiptCompleted | null = null;

    // Transaction Boundary
    await this.uow.execute(async (tx) => {
      // Create GRN aggregate using Factory
      const grn = GoodsReceiptFactory.create(command, this.idGenerator, now);

      // Progress status to RECEIVED
      const receivedEventId = this.idGenerator.generateUuid();
      grn.receive(receivedEventId);

      // Evaluate rule-based inspection policy
      const decision = await this.inspectionPolicy.evaluate(grn);

      if (!decision.autoInspect) {
        // Paused pending quality inspection. Save GRN and stop.
        await this.grnRepo.save(grn, undefined, tx);
        return;
      }

      // Auto inspect all line items
      const inspections = command.items.map(item => ({
        productId: item.productId,
        accepted: Quantity.fromDecimal(item.quantity, 'pcs', 0),
        rejected: new Quantity(0, 'pcs', 0),
        damaged: new Quantity(0, 'pcs', 0),
        quarantine: new Quantity(0, 'pcs', 0)
      }));
      const inspectedEventId = this.idGenerator.generateUuid();
      grn.inspect(inspections, inspectedEventId);

      // Complete aggregate, raising the domain event automatically inside the aggregate root
      const grnEventId = this.idGenerator.generateUuid();
      grn.complete(grnEventId, now);

      // Extract generated domain events to publish post-commit before save clears them
      const grnEvents = grn.getDomainEvents();
      const tempCompletionEvent = grnEvents.find(e => e instanceof GoodsReceiptCompleted) as GoodsReceiptCompleted;
      if (tempCompletionEvent) {
        completionEvent = tempCompletionEvent;
      }

      await this.grnRepo.save(grn, undefined, tx);

      // Update PO Receipt stats via PO sub-service
      if (command.purchaseOrderId) {
        await this.poReceiptService.processReceipt(command.purchaseOrderId, command.items, tx);
      }

      // Update Supplier balance & write accounting entry via sub-service
      const grnTotalValue = grn.totalValue();
      await this.supplierAccountingService.recordGoodsReceiptLiability(
        command.supplierId,
        grn.id,
        grn.documentNumber(),
        command.tenantId,
        grnTotalValue,
        now,
        tx
      );
    });

    // Post-Commit Event Dispatch (outside transaction)
    if (completionEvent) {
      await this.eventBus.publish(completionEvent);

      // Convert domain event to public integration event and publish it
      const mapper = new GoodsReceiptMapper();
      const integrationEvent = mapper.map(completionEvent);
      await this.integrationEventBus.publish(integrationEvent);
    }
  }
}

// 5. ProcessGoodsReceiptHandler (Facade / Adaptor Entrypoint)
export class ProcessGoodsReceiptHandler {
  constructor(private readonly appService: GoodsReceiptApplicationService) {}

  public async handle(command: ProcessGoodsReceiptCommand): Promise<void> {
    await this.appService.processReceipt(command);
  }
}

// Facade workflow class for legacy test compatibility
export class ProcessGoodsReceiptWorkflow {
  private readonly appService: GoodsReceiptApplicationService;
  
  constructor(
    supplierRepo: ISupplierRepository,
    supplierAccountingRepo: ISupplierAccountingRepository,
    poRepo: IPurchaseOrderRepository,
    grnRepo: IGoodsReceiptNoteRepository,
    inspectionPolicy: IGoodsInspectionPolicy,
    eventBus: EventBus,
    idGenerator: IIdGenerator,
    clock: IClock,
    uow: IUnitOfWork,
    integrationEventBus: IntegrationEventBus = new IntegrationEventBus()
  ) {
    const poReceiptService = new PurchaseOrderReceiptService(poRepo, idGenerator);
    const supplierAccountingService = new SupplierAccountingService(supplierRepo, supplierAccountingRepo, idGenerator);
    this.appService = new GoodsReceiptApplicationService(
      supplierRepo,
      supplierAccountingRepo,
      poRepo,
      grnRepo,
      inspectionPolicy,
      eventBus,
      integrationEventBus,
      idGenerator,
      clock,
      uow,
      poReceiptService,
      supplierAccountingService
    );
  }

  public async execute(command: ProcessGoodsReceiptCommand): Promise<void> {
    await this.appService.processReceipt(command);
  }
}
