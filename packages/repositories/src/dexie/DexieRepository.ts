import { RepositoryBase } from '../common/RepositoryBase';
import { AggregateRoot, Specification, ITransaction, RepositoryMetadata, SortExpression, PageRequest, ConcurrencyException, IEventStore, IOutbox } from '@app/platform';
import { Mapper } from '@app/platform';

class DexieFilterCompiler {
  public static compile(expr: any, allowedFields: readonly string[]): (item: any) => boolean {
    const evaluate = (e: any, item: any): boolean => {
      if (e.operator === 'AND') return evaluate(e.left, item) && evaluate(e.right, item);
      if (e.operator === 'OR') return evaluate(e.left, item) || evaluate(e.right, item);
      if (e.operator === 'NOT') return !evaluate(e.left, item);

      if (!allowedFields.includes(e.field)) {
        throw new Error(`SecurityException: Sort or filter field ${e.field} is not indexed.`);
      }

      const itemVal = item[e.field];
      const matchVal = e.value;

      if (e.operator === 'EQ') return itemVal === matchVal;
      if (e.operator === 'NEQ') return itemVal !== matchVal;
      if (e.operator === 'GT') return itemVal > matchVal;
      if (e.operator === 'GTE') return itemVal >= matchVal;
      if (e.operator === 'LT') return itemVal < matchVal;
      if (e.operator === 'LTE') return itemVal <= matchVal;
      if (e.operator === 'LIKE') return String(itemVal).toLowerCase().includes(String(matchVal).toLowerCase());
      if (e.operator === 'IN') return Array.isArray(matchVal) && matchVal.includes(itemVal);

      return false;
    };

    return (item) => evaluate(expr, item);
  }
}

export abstract class DexieRepository<T extends AggregateRoot<any>, S> extends RepositoryBase<T> {
  constructor(
    protected readonly table: any,
    protected readonly metadata: RepositoryMetadata,
    protected readonly mapper: Mapper<T, S>,
    protected readonly eventStore?: IEventStore,
    protected readonly outbox?: IOutbox
  ) {
    super();
  }

  async findById(id: string): Promise<T | null> {
    const record = await this.table.get(id);
    if (!record || (this.metadata.capabilities.softDelete && record.isDeleted)) return null;
    return this.mapper.toDomain(record);
  }

  async exists(id: string): Promise<boolean> {
    const record = await this.table.get(id);
    return !!record && !(this.metadata.capabilities.softDelete && record.isDeleted);
  }

  async save(aggregate: T, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined && this.metadata.capabilities.optimisticConcurrency) {
      const record = await this.table.get(aggregate.id);
      if (record && record.version !== expectedVersion) {
        throw new ConcurrencyException(`Aggregate version mismatch. Expected ${expectedVersion}, got ${record.version}`);
      }
    }
    const record = this.mapper.toPersistence(aggregate);
    await this.table.put(record);

    // Auto-route domain events
    if (this.eventStore && this.outbox) {
      const events = aggregate.getDomainEvents();
      if (events.length > 0) {
        const storedEvents = events.map(e => ({
          id: e.id,
          tenantId: (e as any).tenantId || (aggregate as any).tenantId?.() || 'global',
          aggregateId: e.aggregateId,
          aggregateType: this.metadata.aggregateName,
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
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    if (this.metadata.capabilities.softDelete) {
      const record = await this.table.get(id);
      if (record) {
        record.isDeleted = true;
        record.updatedAt = Date.now();
        await this.table.put(record);
      }
    } else {
      await this.table.delete(id);
    }
  }

  async findMatching(specification: Specification<T>, sort?: SortExpression[], page?: PageRequest): Promise<T[]> {
    const filterFn = DexieFilterCompiler.compile(specification.toExpression(), this.metadata.indexes);
    let collection = this.table.filter((item: any) => {
      const softCheck = this.metadata.capabilities.softDelete ? !item.isDeleted : true;
      return softCheck && filterFn(item);
    });

    let records = await collection.toArray();

    if (sort && sort.length > 0) {
      for (const s of sort) {
        if (!this.metadata.indexes.includes(s.field)) {
          throw new Error(`SecurityException: Sort field ${s.field} is not indexed.`);
        }
      }
      records.sort((a: any, b: any) => {
        for (const s of sort) {
          if (a[s.field] < b[s.field]) return s.direction === 'ASC' ? -1 : 1;
          if (a[s.field] > b[s.field]) return s.direction === 'ASC' ? 1 : -1;
        }
        return 0;
      });
    }

    if (page) {
      if (page.offset !== undefined) {
        records = records.slice(page.offset);
      }
      if (page.limit !== undefined) {
        records = records.slice(0, page.limit);
      }
    }

    return records.map((r: any) => this.mapper.toDomain(r));
  }

  async *stream(specification: Specification<T>, sort?: SortExpression[]): AsyncIterable<T> {
    const records = await this.findMatching(specification, sort);
    for (const record of records) {
      yield record;
    }
  }

  async count(specification: Specification<T>): Promise<number> {
    const filterFn = DexieFilterCompiler.compile(specification.toExpression(), this.metadata.indexes);
    return this.table.filter((item: any) => {
      const softCheck = this.metadata.capabilities.softDelete ? !item.isDeleted : true;
      return softCheck && filterFn(item);
    }).count();
  }
}
