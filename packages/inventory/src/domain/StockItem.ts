import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
import { StockDimensions } from './StockDimensions';
import { NegativeStockEvaluation } from './NegativeStockPolicy';
import { StockAdjusted, NegativeStockWarningRaised, StockItemCreated } from '../events/InventoryEvents';

export interface StockItemState {
  readonly tenantId: string;
  readonly productId: string;
  readonly dimensions: StockDimensions;
  readonly quantity: Quantity;
}

export class StockItem implements AggregateRoot<StockItemState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string, // UUID
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: StockItemState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public productId() { return this._state.productId; }
  public dimensions() { return this._state.dimensions; }
  public quantity() { return this._state.quantity; }

  public static create(
    id: string,
    tenantId: string,
    productId: string,
    dimensions: StockDimensions,
    unit: 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'm' | 'cm',
    precision: number,
    now: number
  ): StockItem {
    const item = new StockItem(id, 1, false, now, now, {
      tenantId,
      productId,
      dimensions,
      quantity: new Quantity(0, unit, precision)
    });
    item._domainEvents.push(new StockItemCreated(id, tenantId, productId));
    return item;
  }

  public adjustStock(change: Quantity, evaluation: NegativeStockEvaluation, now: number): void {
    if (evaluation.decision === 'BLOCKED') {
      throw new Error(evaluation.message);
    }

    if (evaluation.decision === 'WARNING') {
      this._domainEvents.push(new NegativeStockWarningRaised(this.id, change.toDecimal()));
    }

    const nextQty = this._state.quantity.add(change);
    this._state = {
      ...this._state,
      quantity: nextQty
    };
    this.version++;
    
    this._domainEvents.push(new StockAdjusted(this.id, change.toDecimal(), evaluation.decision));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): StockItemState { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'Merge'; }
}
