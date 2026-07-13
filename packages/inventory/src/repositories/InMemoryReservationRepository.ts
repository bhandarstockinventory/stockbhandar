import { IReservationRepository } from './IReservationRepository';
import { Reservation } from '../domain/Reservation';
import { Quantity, Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryReservationRepository implements IReservationRepository {
  private readonly reservations = new Map<string, Reservation>();

  constructor(
    private readonly eventStore?: any,
    private readonly outbox?: any
  ) {}

  async save(aggregate: Reservation, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    this.reservations.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: 'Reservation',
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map(e => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: 'PENDING',
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }

  async findById(id: string): Promise<Reservation | null> {
    return this.reservations.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.reservations.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.reservations.delete(id);
  }

  async findActiveBySourceDocument(sourceDocumentId: string): Promise<Reservation[]> {
    return Array.from(this.reservations.values()).filter(
      r => r.sourceDocumentId() === sourceDocumentId && r.status() === 'ACTIVE'
    );
  }

  async getReservedQuantity(stockItemId: string, now: number): Promise<Quantity> {
    let totalAmount = 0;
    let unit: 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'm' | 'cm' = 'pcs';
    let precision = 0;

    for (const r of this.reservations.values()) {
      if (r.stockItemId() === stockItemId && r.status() === 'ACTIVE' && !r.isExpired(now)) {
        totalAmount += r.quantity().amount;
        unit = r.quantity().unit;
        precision = r.quantity().precision;
      }
    }

    return new Quantity(totalAmount, unit, precision);
  }

  async findActiveReservations(stockItemId: string): Promise<Reservation[]> {
    return Array.from(this.reservations.values()).filter(
      r => r.stockItemId() === stockItemId && r.status() === 'ACTIVE'
    );
  }

  async findMatching(specification: Specification<Reservation>, sort?: SortExpression[], page?: PageRequest): Promise<Reservation[]> {
    return Array.from(this.reservations.values());
  }

  async *stream(specification: Specification<Reservation>, sort?: SortExpression[]): AsyncIterable<Reservation> {
    for (const r of this.reservations.values()) {
      yield r;
    }
  }

  async count(specification: Specification<Reservation>): Promise<number> {
    return this.reservations.size;
  }
}
