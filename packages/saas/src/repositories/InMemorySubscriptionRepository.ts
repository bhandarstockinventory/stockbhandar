import { ISubscriptionRepository } from './ISubscriptionRepository';
import { Subscription } from '../domain/Subscription';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemorySubscriptionRepository implements ISubscriptionRepository {
  private readonly subscriptions = new Map<string, Subscription>();

  constructor(
    private readonly eventStore?: any,
    private readonly outbox?: any
  ) {}

  async save(aggregate: Subscription, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    this.subscriptions.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: 'Subscription',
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

  async findById(id: string): Promise<Subscription | null> {
    return this.subscriptions.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.subscriptions.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.subscriptions.delete(id);
  }

  async findByTenantId(tenantId: string): Promise<Subscription | null> {
    for (const sub of this.subscriptions.values()) {
      if (sub.tenantId() === tenantId) {
        return sub;
      }
    }
    return null;
  }

  async findMatching(specification: Specification<Subscription>, sort?: SortExpression[], page?: PageRequest): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values());
  }

  async *stream(specification: Specification<Subscription>, sort?: SortExpression[]): AsyncIterable<Subscription> {
    for (const s of this.subscriptions.values()) {
      yield s;
    }
  }

  async count(specification: Specification<Subscription>): Promise<number> {
    return this.subscriptions.size;
  }
}
