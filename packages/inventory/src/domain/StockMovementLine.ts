import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
import { StockDimensions } from './StockDimensions';
import { InventoryMovementType } from './InventoryLedgerEntry';

export interface MovementLineState {
  readonly productId: string;
  readonly quantity: Quantity; // Must be positive, unsigned quantity
  readonly unitCost: Money;
  readonly movementType: InventoryMovementType;
  readonly sourceDimensions: StockDimensions | null;
  readonly destDimensions: StockDimensions | null;
}

export class StockMovementLine {
  constructor(
    public readonly id: string,
    private _state: MovementLineState
  ) {
    if (this._state.quantity.amount <= 0) {
      throw new Error('Quantity must be a positive, unsigned value.');
    }
  }

  public productId() { return this._state.productId; }
  public quantity() { return this._state.quantity; }
  public unitCost() { return this._state.unitCost; }
  public movementType() { return this._state.movementType; }
  public sourceDimensions() { return this._state.sourceDimensions; }
  public destDimensions() { return this._state.destDimensions; }

  public toSnapshot(): MovementLineState {
    return { ...this._state };
  }
}
