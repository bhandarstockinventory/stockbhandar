import { IStockItemRepository } from './IStockItemRepository';
import { StockItem } from '../domain/StockItem';
import { StockDimensions } from '../domain/StockDimensions';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryStockItemRepository implements IStockItemRepository {
  private readonly items = new Map<string, StockItem>();

  constructor(
    private readonly eventStore?: any,
    private readonly outbox?: any
  ) {}

  async save(aggregate: StockItem, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    
    // Check unique constraint: (tenantId, productId, dimensions.toKey()) must be unique
    for (const existing of this.items.values()) {
      if (
        existing.id !== aggregate.id &&
        existing.tenantId() === aggregate.tenantId() &&
        existing.productId() === aggregate.productId() &&
        existing.dimensions().toKey() === aggregate.dimensions().toKey()
      ) {
        throw new Error('Duplicate stock item unique constraint violation.');
      }
    }

    this.items.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: 'StockItem',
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

  async findById(id: string): Promise<StockItem | null> {
    return this.items.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.items.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.items.delete(id);
  }

  async findByProductAndDimensions(productId: string, dimensions: StockDimensions): Promise<StockItem | null> {
    for (const item of this.items.values()) {
      if (item.productId() === productId && item.dimensions().toKey() === dimensions.toKey()) {
        return item;
      }
    }
    return null;
  }

  async findByProduct(productId: string): Promise<StockItem[]> {
    return Array.from(this.items.values()).filter(item => item.productId() === productId);
  }

  async findByLocation(locationId: string): Promise<StockItem[]> {
    return Array.from(this.items.values()).filter(item => item.dimensions().locationId === locationId);
  }

  async findMatching(specification: Specification<StockItem>, sort?: SortExpression[], page?: PageRequest): Promise<StockItem[]> {
    return Array.from(this.items.values());
  }

  async *stream(specification: Specification<StockItem>, sort?: SortExpression[]): AsyncIterable<StockItem> {
    for (const item of this.items.values()) {
      yield item;
    }
  }

  async count(specification: Specification<StockItem>): Promise<number> {
    return this.items.size;
  }
}
