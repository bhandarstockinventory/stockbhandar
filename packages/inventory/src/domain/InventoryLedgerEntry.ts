import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
import { StockDimensions } from './StockDimensions';

export type InventoryMovementType = 
  | 'OPENING_BALANCE'
  | 'RECEIPT'
  | 'ISSUE'
  | 'TRANSFER_IN'
  | 'TRANSFER_OUT'
  | 'ADJUSTMENT_IN'
  | 'ADJUSTMENT_OUT'
  | 'RESERVATION'
  | 'RESERVATION_RELEASE'
  | 'RETURN_IN'
  | 'RETURN_OUT'
  | 'PRODUCTION_INPUT'
  | 'PRODUCTION_OUTPUT'
  | 'SCRAP'
  | 'EXPIRED'
  | 'DAMAGED'
  | 'COUNT_GAIN'
  | 'COUNT_LOSS';

export interface LedgerEntryState {
  readonly id: string;
  readonly tenantId: string;
  readonly productId: string;
  readonly dimensions: StockDimensions;
  readonly quantity: Quantity; // Positive for IN, Negative for OUT
  readonly unitCost: Money;
  readonly runningCost: Money;
  readonly movementType: InventoryMovementType;
  readonly documentReference: string;
  readonly reason: string;
  readonly occurredAt: number;
}

export class InventoryLedgerEntry {
  constructor(
    public readonly id: string,
    private _state: LedgerEntryState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public productId() { return this._state.productId; }
  public dimensions() { return this._state.dimensions; }
  public quantity() { return this._state.quantity; }
  public unitCost() { return this._state.unitCost; }
  public runningCost() { return this._state.runningCost; }
  public movementType() { return this._state.movementType; }
  public documentReference() { return this._state.documentReference; }
  public reason() { return this._state.reason; }
  public occurredAt() { return this._state.occurredAt; }

  public toSnapshot(): LedgerEntryState {
    return { ...this._state };
  }
}
