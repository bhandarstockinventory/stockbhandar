import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';

export type MovementType = 'RECEIPT' | 'TRANSFER_IN' | 'TRANSFER_OUT' | 'ADJUSTMENT' | 'SALE' | 'RETURN';

export interface StockMovementState {
  productId: string;
  sourceLocationId?: string;
  destinationLocationId?: string;
  quantity: Quantity;
  type: MovementType;
  referenceId?: string; // e.g. SaleId, PurchaseOrderId
  notes?: string;
}

export class StockMovement implements AggregateRoot<StockMovementState> {
  public version: number = 1;
  public isDeleted: boolean = false;
  public createdAt: number;
  public updatedAt: number;
  private events: any[] = [];

  constructor(
    public id: string,
    public state: StockMovementState,
    public serverId?: string
  ) {
    this.createdAt = Date.now();
    this.updatedAt = Date.now();
  }

  static create(id: string, state: StockMovementState): StockMovement {
    const movement = new StockMovement(id, state);
    movement.events.push({
      id: crypto.randomUUID(),
      type: 'StockMovementRecorded',
      aggregateId: id,
      aggregateType: 'StockMovement',
      context: 'Inventory',
      payload: state,
      timestamp: Date.now(),
      version: 1
    });
    return movement;
  }

  getDomainEvents() { return this.events; }
  clearDomainEvents() { this.events = []; }
  toSnapshot(): StockMovementState { return { ...this.state }; }
  
  conflictPolicy(): ConflictPolicy {
    return 'Immutable'; // Movements are immutable ledger entries
  }
}
