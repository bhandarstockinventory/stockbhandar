import { ICatalogRepository } from './ICatalogRepository';
import { CatalogProduct } from '../domain/CatalogProduct';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryCatalogRepository implements ICatalogRepository {
  private readonly products = new Map<string, CatalogProduct>();

  constructor(
    private readonly eventStore?: any,
    private readonly outbox?: any
  ) {}

  async save(aggregate: CatalogProduct, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    this.products.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: 'CatalogProduct',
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

  async findById(id: string): Promise<CatalogProduct | null> {
    return this.products.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.products.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.products.delete(id);
  }

  async findByBarcode(barcode: string, tenantId: string): Promise<CatalogProduct | null> {
    for (const p of this.products.values()) {
      if (p.tenantId() === tenantId) {
        if (p.barcodes().some(b => b.barcode === barcode)) return p;
        if (p.variants().some(v => v.barcodes().some(b => b.barcode === barcode))) return p;
      }
    }
    return null;
  }

  async findBySku(sku: string, tenantId: string): Promise<CatalogProduct | null> {
    for (const p of this.products.values()) {
      if (p.tenantId() === tenantId) {
        if (p.sku() === sku) return p;
        if (p.variants().some(v => v.sku() === sku)) return p;
      }
    }
    return null;
  }

  async findMatching(specification: Specification<CatalogProduct>, sort?: SortExpression[], page?: PageRequest): Promise<CatalogProduct[]> {
    return Array.from(this.products.values());
  }

  async *stream(specification: Specification<CatalogProduct>, sort?: SortExpression[]): AsyncIterable<CatalogProduct> {
    for (const p of this.products.values()) {
      yield p;
    }
  }

  async count(specification: Specification<CatalogProduct>): Promise<number> {
    return this.products.size;
  }
}
