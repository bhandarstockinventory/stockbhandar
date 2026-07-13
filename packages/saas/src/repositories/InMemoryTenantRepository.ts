import { ITenantRepository } from './ITenantRepository';
import { Tenant } from '../domain/Tenant';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryTenantRepository implements ITenantRepository {
  private readonly tenants = new Map<string, Tenant>();

  constructor(
    private readonly eventStore?: any,
    private readonly outbox?: any
  ) {}

  async save(aggregate: Tenant, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    this.tenants.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: aggregate.id,
        aggregateId: e.aggregateId,
        aggregateType: 'Tenant',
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

  async findById(id: string): Promise<Tenant | null> {
    return this.tenants.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.tenants.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.tenants.delete(id);
  }

  async findMatching(specification: Specification<Tenant>, sort?: SortExpression[], page?: PageRequest): Promise<Tenant[]> {
    return Array.from(this.tenants.values());
  }

  async *stream(specification: Specification<Tenant>, sort?: SortExpression[]): AsyncIterable<Tenant> {
    for (const t of this.tenants.values()) {
      yield t;
    }
  }

  async count(specification: Specification<Tenant>): Promise<number> {
    return this.tenants.size;
  }
}
