import { IStockItemRepository } from '../repositories/IStockItemRepository';
import { IInventoryLedgerRepository } from '../repositories/IInventoryLedgerRepository';
import { StockMovementDocument } from '../domain/StockMovementDocument';
import { StockMovementLine } from '../domain/StockMovementLine';
import { InventoryLedgerEntry, InventoryMovementType } from '../domain/InventoryLedgerEntry';
import { StockItem } from '../domain/StockItem';
import { StockDimensions } from '../domain/StockDimensions';
import { DocumentOrigin, BoundedContextName } from '../domain/DocumentOrigin';
import { ICostingPolicy } from '../services/ICostingPolicy';
import { ICostBasisProvider } from '../services/ICostBasisProvider';
import { IPostingPolicy } from '../services/IPostingPolicy';
import { InventoryPostingValidator } from '../services/InventoryPostingValidator';
import { NegativeStockPolicy } from '../domain/NegativeStockPolicy';
import { Quantity, IClock, IUnitOfWork } from '@app/platform';
import { Money } from '@app/shared';
import { PostInventoryMovementCommand } from '../commands/PostInventoryMovementCommand';

export class PostInventoryMovementHandler {
  constructor(
    private readonly stockRepo: IStockItemRepository,
    private readonly ledgerRepo: IInventoryLedgerRepository,
    private readonly costingPolicy: ICostingPolicy,
    private readonly costBasisProvider: ICostBasisProvider,
    private readonly postingPolicy: IPostingPolicy,
    private readonly clock: IClock,
    private readonly uow: IUnitOfWork
  ) {}

  public async handle(command: PostInventoryMovementCommand | any): Promise<void> {
    const payload = command.payload || command;
    const now = this.clock.currentTime().getTime();
    const origin = new DocumentOrigin(payload.originContext, payload.originDocType, payload.originDocId);

    const document = StockMovementDocument.create(
      payload.documentId,
      payload.tenantId,
      payload.businessId,
      payload.documentNumber,
      origin,
      payload.performedBy,
      payload.notes || null,
      now
    );

    // 1. Evaluate posting eligibility using Rule Pipeline
    const decision = await this.postingPolicy.evaluate(document);
    if (!decision.canPost) throw new Error(`Posting blocked: ${decision.reason}`);

    await this.uow.execute(async (tx) => {
      for (const item of payload.items) {
        const qty = Quantity.fromDecimal(item.quantity, 'pcs', 0);
        const cost = Money.fromDecimal(item.unitCost, 'INR');
        const dims = new StockDimensions(item.locationId, item.batchNumber || null);

        // Add proper Entity line to aggregate
        const line = new StockMovementLine(crypto.randomUUID(), {
          productId: item.productId,
          quantity: qty,
          unitCost: cost,
          movementType: item.movementType,
          sourceDimensions: null,
          destDimensions: dims
        });
        document.addLine(line);

        // 2. Load StockItem
        let stockItem = await this.stockRepo.findByProductAndDimensions(item.productId, dims);
        if (!stockItem) {
          stockItem = StockItem.create(crypto.randomUUID(), payload.tenantId, item.productId, dims, 'pcs', 0, now);
        }

        // 3. Determine direction based on MovementType
        const isIncrement = ['RECEIPT', 'TRANSFER_IN', 'ADJUSTMENT_IN', 'OPENING_BALANCE', 'PRODUCTION_OUTPUT', 'RETURN_IN', 'COUNT_GAIN'].includes(item.movementType);
        const direction = isIncrement ? 'IN' : 'OUT';

        // 4. Validate Posting Invariant
        InventoryPostingValidator.validatePosting(stockItem, qty, direction, { allowNegativeStock: false });

        // 5. Cost Valuation
        const currentQty = stockItem.quantity();
        const currentWac = await this.costBasisProvider.getCurrentCost(item.productId, dims);
        const nextWac = this.costingPolicy.calculateRunningCost(currentQty, currentWac, qty, cost);

        // 6. Update physical stock
        const signedChange = direction === 'IN' ? qty : new Quantity(-qty.amount, qty.unit, qty.precision);
        const evalState = NegativeStockPolicy.evaluate(currentQty, signedChange, { allowNegativeStock: false });
        stockItem.adjustStock(signedChange, evalState, now);
        await this.stockRepo.save(stockItem, undefined, tx);

        // 7. Post Ledger fact (Ledger stores signed quantity representing change)
        const ledgerFact = new InventoryLedgerEntry(crypto.randomUUID(), {
          id: crypto.randomUUID(),
          tenantId: payload.tenantId,
          productId: item.productId,
          dimensions: dims,
          quantity: signedChange,
          unitCost: cost,
          runningCost: nextWac,
          movementType: item.movementType,
          documentReference: payload.documentId,
          reason: payload.notes || 'Posted movement',
          occurredAt: now
        });
        await this.ledgerRepo.save(ledgerFact);
      }

      document.post(now);
    });
  }
}
