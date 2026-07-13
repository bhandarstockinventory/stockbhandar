import { IPriceEntryRepository } from './IPriceEntryRepository';
import { PriceEntry } from '../domain/PriceEntry';
import { IPriceProvider } from '../services/IPriceProvider';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryPriceEntryRepository implements IPriceEntryRepository, IPriceProvider {
  private readonly entries = new Map<string, PriceEntry>();

  constructor(
    private readonly eventStore?: any,
    private readonly outbox?: any
  ) {}

  async save(aggregate: PriceEntry, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    this.entries.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: 'PriceEntry',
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

  async findById(id: string): Promise<PriceEntry | null> {
    return this.entries.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.entries.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.entries.delete(id);
  }

  async findActivePrices(
    tenantId: string,
    priceListId: string,
    productId: string,
    variantId: string | null,
    atTimestamp: number
  ): Promise<PriceEntry[]> {
    const list: PriceEntry[] = [];
    for (const e of this.entries.values()) {
      if (
        e.tenantId() === tenantId &&
        e.priceListId() === priceListId &&
        e.productId() === productId &&
        e.variantId() === variantId &&
        atTimestamp >= e.effectiveFrom() &&
        (e.effectiveTo() === null || atTimestamp <= e.effectiveTo()!)
      ) {
        list.push(e);
      }
    }
    return list;
  }

  async findMatching(specification: Specification<PriceEntry>, sort?: SortExpression[], page?: PageRequest): Promise<PriceEntry[]> {
    return Array.from(this.entries.values());
  }

  async *stream(specification: Specification<PriceEntry>, sort?: SortExpression[]): AsyncIterable<PriceEntry> {
    for (const e of this.entries.values()) {
      yield e;
    }
  }

  async count(specification: Specification<PriceEntry>): Promise<number> {
    return this.entries.size;
  }
}
