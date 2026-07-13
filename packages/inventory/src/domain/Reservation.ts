import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
import { 
  ReservationCreated, 
  ReservationReleased, 
  ReservationCancelled, 
  ReservationFulfilled,
  ReservationExpired
} from '../events/InventoryEvents';

export type ReservationStatus = 'ACTIVE' | 'RELEASED' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED';

export interface ReservationState {
  readonly tenantId: string;
  readonly sourceDocumentId: string; // e.g. SalesOrder ID
  readonly stockItemId: string;
  readonly quantity: Quantity;
  readonly expiresAt: number | null;
  readonly status: ReservationStatus;
}

export class Reservation implements AggregateRoot<ReservationState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string, // UUID
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: ReservationState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public sourceDocumentId() { return this._state.sourceDocumentId; }
  public stockItemId() { return this._state.stockItemId; }
  public quantity() { return this._state.quantity; }
  public expiresAt() { return this._state.expiresAt; }
  public status() { return this._state.status; }

  public static create(
    id: string,
    tenantId: string,
    sourceDocumentId: string,
    stockItemId: string,
    quantity: Quantity,
    expiresAt: number | null,
    now: number
  ): Reservation {
    const reservation = new Reservation(id, 1, false, now, now, {
      tenantId,
      sourceDocumentId,
      stockItemId,
      quantity,
      expiresAt,
      status: 'ACTIVE'
    });
    reservation._domainEvents.push(new ReservationCreated(id, stockItemId, quantity.toDecimal()));
    return reservation;
  }

  public isExpired(now: number): boolean {
    return this._state.status === 'ACTIVE' && this._state.expiresAt !== null && now > this._state.expiresAt;
  }

  public expire(): void {
    if (this._state.status !== 'ACTIVE') throw new Error('Only active reservations can be expired.');
    this._state = { ...this._state, status: 'EXPIRED' };
    this.version++;
    this._domainEvents.push(new ReservationExpired(this.id));
  }

  public release(): void {
    if (this._state.status !== 'ACTIVE') throw new Error('Only active reservations can be released.');
    this._state = { ...this._state, status: 'RELEASED' };
    this.version++;
    this._domainEvents.push(new ReservationReleased(this.id));
  }

  public fulfill(): void {
    if (this._state.status !== 'ACTIVE') throw new Error('Only active reservations can be fulfilled.');
    this._state = { ...this._state, status: 'FULFILLED' };
    this.version++;
    this._domainEvents.push(new ReservationFulfilled(this.id));
  }

  public cancel(): void {
    if (this._state.status !== 'ACTIVE') throw new Error('Only active reservations can be cancelled.');
    this._state = { ...this._state, status: 'CANCELLED' };
    this.version++;
    this._domainEvents.push(new ReservationCancelled(this.id));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): ReservationState { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'Immutable'; }
}
