import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
import { Money } from '@app/shared';
import { 
  GoodsReceiptNoteCreated,
  GoodsReceiptNoteLineAdded,
  GoodsReceiptNoteReceived,
  GoodsReceiptNoteInspected,
  GoodsReceiptCompleted 
} from '../events/ProcurementEvents';
import { 
  GoodsReceiptAlreadyCompletedException, 
  DuplicateProductLineException, 
  InvalidPurchaseOrderStateException 
} from './Exceptions';

export type GoodsReceiptStatus = 'DRAFT' | 'RECEIVED' | 'INSPECTED' | 'COMPLETED' | 'CANCELLED';
export type QualityInspectionStatus = 'PENDING' | 'PASSED' | 'FAILED' | 'PARTIAL';

export interface GoodsReceiptNoteLineState {
  readonly id: string;
  readonly productId: string;
  readonly receivedQuantity: Quantity;
  readonly acceptedQuantity: Quantity;
  readonly rejectedQuantity: Quantity;
  readonly damagedQuantity: Quantity;
  readonly quarantineQuantity: Quantity;
  readonly unitCost: Money;
  readonly lineTotal: Money;
  readonly purchaseOrderLineId: string | null;
}

export class GoodsReceiptNoteLine {
  constructor(
    public readonly id: string,
    private _state: GoodsReceiptNoteLineState
  ) {}

  public productId() { return this._state.productId; }
  public receivedQuantity() { return this._state.receivedQuantity; }
  public acceptedQuantity() { return this._state.acceptedQuantity; }
  public rejectedQuantity() { return this._state.rejectedQuantity; }
  public damagedQuantity() { return this._state.damagedQuantity; }
  public quarantineQuantity() { return this._state.quarantineQuantity; }
  public unitCost() { return this._state.unitCost; }
  public lineTotal() { return this._state.lineTotal; }
  public purchaseOrderLineId() { return this._state.purchaseOrderLineId; }

  public updateInspection(
    accepted: Quantity,
    rejected: Quantity,
    damaged: Quantity,
    quarantine: Quantity
  ): GoodsReceiptNoteLine {
    const totalInspected = accepted.amount + rejected.amount + damaged.amount + quarantine.amount;
    if (totalInspected > this._state.receivedQuantity.amount) {
      throw new Error(`Total inspected ${totalInspected} exceeds received quantity ${this._state.receivedQuantity.amount}.`);
    }
    return new GoodsReceiptNoteLine(this.id, {
      ...this._state,
      acceptedQuantity: accepted,
      rejectedQuantity: rejected,
      damagedQuantity: damaged,
      quarantineQuantity: quarantine
    });
  }

  public toSnapshot(): GoodsReceiptNoteLineState {
    return { ...this._state };
  }
}

export interface GoodsReceiptNoteState {
  readonly tenantId: string;
  readonly businessId: string;
  readonly supplierId: string;
  readonly documentNumber: string;
  readonly status: GoodsReceiptStatus;
  readonly qualityInspectionStatus: QualityInspectionStatus;
  readonly purchaseOrderId: string | null;
  readonly notes: string | null;
  readonly createdBy: string;
  readonly lines: GoodsReceiptNoteLine[];
}

export class GoodsReceiptNote implements AggregateRoot<GoodsReceiptNoteState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: GoodsReceiptNoteState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public supplierId() { return this._state.supplierId; }
  public documentNumber() { return this._state.documentNumber; }
  public status() { return this._state.status; }
  public lines(): ReadonlyArray<GoodsReceiptNoteLine> { return this._state.lines; }
  public qualityInspectionStatus() { return this._state.qualityInspectionStatus; }
  public purchaseOrderId() { return this._state.purchaseOrderId; }
  public notes() { return this._state.notes; }
  public createdBy() { return this._state.createdBy; }

  public totalValue(): Money {
    let total = Money.fromMinorUnits(0, 'INR');
    for (const line of this._state.lines) {
      total = total.add(line.lineTotal());
    }
    return total;
  }

  public static create(
    id: string,
    tenantId: string,
    businessId: string,
    supplierId: string,
    documentNumber: string,
    purchaseOrderId: string | null,
    createdBy: string,
    eventId: string,
    now: number
  ): GoodsReceiptNote {
    const grn = new GoodsReceiptNote(id, 1, false, now, now, {
      tenantId,
      businessId,
      supplierId,
      documentNumber,
      status: 'DRAFT',
      qualityInspectionStatus: 'PENDING',
      purchaseOrderId,
      notes: null,
      createdBy,
      lines: []
    });
    grn._domainEvents.push(new GoodsReceiptNoteCreated(id, tenantId, supplierId, documentNumber, eventId));
    return grn;
  }

  public addLine(
    lineId: string,
    productId: string,
    receivedQty: Quantity,
    unitCost: Money,
    poLineId: string | null,
    eventId: string
  ): void {
    if (this._state.status !== 'DRAFT') {
      throw new GoodsReceiptAlreadyCompletedException(this.id);
    }
    
    // Disallow duplicate product lines in GRN (unlike PO where they are merged)
    const exists = this._state.lines.some(l => l.productId() === productId);
    if (exists) {
      throw new DuplicateProductLineException(productId);
    }

    const lineTotal = unitCost.multiply(receivedQty.amount);
    const line = new GoodsReceiptNoteLine(lineId, {
      id: lineId,
      productId,
      receivedQuantity: receivedQty,
      acceptedQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
      rejectedQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
      damagedQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
      quarantineQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
      unitCost,
      lineTotal,
      purchaseOrderLineId: poLineId
    });
    this._state.lines.push(line);
    this.version++;
    this._domainEvents.push(new GoodsReceiptNoteLineAdded(this.id, lineId, productId, receivedQty.toDecimal(), unitCost.toDecimal(), eventId));
  }

  public receive(eventId: string): void {
    if (this._state.status !== 'DRAFT') {
      throw new GoodsReceiptAlreadyCompletedException(this.id);
    }
    this._state = { ...this._state, status: 'RECEIVED' };
    this.version++;
    this._domainEvents.push(new GoodsReceiptNoteReceived(this.id, eventId));
  }

  public inspect(itemInspections: Array<{
    productId: string;
    accepted: Quantity;
    rejected: Quantity;
    damaged: Quantity;
    quarantine: Quantity;
  }>, eventId: string): void {
    if (this._state.status !== 'RECEIVED') {
      throw new InvalidPurchaseOrderStateException(this.documentNumber(), this._state.status, 'Can only inspect goods that have been received.');
    }

    const updatedLines = this._state.lines.map(line => {
      const match = itemInspections.find(i => i.productId === line.productId());
      if (match) {
        return line.updateInspection(match.accepted, match.rejected, match.damaged, match.quarantine);
      }
      return line;
    });

    let anyFailed = false;
    let fullyInspected = true;

    for (const line of updatedLines) {
      const inspectedAmount = line.acceptedQuantity().amount + line.rejectedQuantity().amount + line.damagedQuantity().amount + line.quarantineQuantity().amount;
      if (inspectedAmount < line.receivedQuantity().amount) {
        fullyInspected = false;
      }
      if (line.rejectedQuantity().amount > 0 || line.damagedQuantity().amount > 0) {
        anyFailed = true;
      }
    }

    this._state = {
      ...this._state,
      lines: updatedLines,
      status: fullyInspected ? 'INSPECTED' : 'RECEIVED',
      qualityInspectionStatus: anyFailed ? 'PARTIAL' : 'PASSED'
    };
    this.version++;
    this._domainEvents.push(new GoodsReceiptNoteInspected(
      this.id,
      itemInspections.map(i => ({ productId: i.productId, acceptedDecimal: i.accepted.toDecimal() })),
      eventId
    ));
  }

  public complete(eventId: string, now: number): void {
    if (this._state.status !== 'INSPECTED' && this._state.status !== 'RECEIVED') {
      throw new InvalidPurchaseOrderStateException(this.documentNumber(), this._state.status, 'Cannot complete GRN from current status.');
    }
    this._state = {
      ...this._state,
      status: 'COMPLETED'
    };
    this.version++;

    // Prepare serializable items array for Event-Carried State Transfer
    const items = this._state.lines.map(l => ({
      productId: l.productId(),
      quantity: l.acceptedQuantity().amount, // Only dispatch accepted stock to inventory!
      unitCost: l.unitCost().toDecimal(),
      locationId: 'loc-1' // Default storage location
    }));

    // Raise aggregate event automatically
    this._domainEvents.push(new GoodsReceiptCompleted(
      this.id,
      this.id,
      this.supplierId(),
      this.totalValue().toDecimal(),
      this.purchaseOrderId(),
      this.businessId(),
      this.tenantId(),
      this.documentNumber(),
      items,
      eventId
    ));
  }

  public cancel(): void {
    if (this._state.status === 'COMPLETED' || this._state.status === 'CANCELLED') {
      throw new GoodsReceiptAlreadyCompletedException(this.id);
    }
    this._state = {
      ...this._state,
      status: 'CANCELLED'
    };
    this.version++;
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): GoodsReceiptNoteState {
    return {
      ...this._state,
      lines: this._state.lines.map(l => l.toSnapshot())
    };
  }
  conflictPolicy(): ConflictPolicy { return 'Immutable'; }
}
