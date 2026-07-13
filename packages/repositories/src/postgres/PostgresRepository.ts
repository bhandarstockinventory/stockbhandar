import { RepositoryBase } from '../common/RepositoryBase';
import { AggregateRoot, Specification, ITransaction, RepositoryMetadata, SortExpression, PageRequest, ConcurrencyException, IEventStore, IOutbox } from '@app/platform';
import { Mapper } from '@app/platform';

class SqlExpressionCompiler {
  public static compile(expr: any, allowedFields: readonly string[]): { sql: string; params: any[] } {
    const params: any[] = [];
    const build = (e: any): string => {
      if (e.operator === 'AND') return `(${build(e.left)} AND ${build(e.right)})`;
      if (e.operator === 'OR') return `(${build(e.left)} OR ${build(e.right)})`;
      if (e.operator === 'NOT') return `(NOT ${build(e.left)})`;
      
      const fieldName = this.toSnakeCase(e.field);
      if (!allowedFields.includes(e.field) && !allowedFields.includes(fieldName)) {
        throw new Error(`SecurityException: Unregistered or invalid sort/filter field: ${e.field}`);
      }

      params.push(e.value);
      const paramPlaceholder = `$${params.length}`;
      let sqlOp = '=';
      if (e.operator === 'NEQ') sqlOp = '!=';
      else if (e.operator === 'GT') sqlOp = '>';
      else if (e.operator === 'GTE') sqlOp = '>=';
      else if (e.operator === 'LT') sqlOp = '<';
      else if (e.operator === 'LTE') sqlOp = '<=';
      else if (e.operator === 'LIKE') sqlOp = 'ILIKE';
      else if (e.operator === 'IN') sqlOp = 'IN';

      return `${fieldName} ${sqlOp} ${paramPlaceholder}`;
    };

    const sql = build(expr);
    return { sql, params };
  }

  private static toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}

export abstract class PostgresRepository<T extends AggregateRoot<any>, S> extends RepositoryBase<T> {
  constructor(
    protected readonly pool: any,
    protected readonly metadata: RepositoryMetadata,
    protected readonly mapper: Mapper<T, S>,
    protected readonly eventStore?: IEventStore,
    protected readonly outbox?: IOutbox,
    protected readonly logger?: any
  ) {
    super();
  }

  protected getExecutor(tx?: ITransaction): any {
    return tx && (tx as any).client ? (tx as any).client : this.pool;
  }

  async findById(id: string): Promise<T | null> {
    const filter = this.metadata.capabilities.softDelete ? 'AND deleted_at IS NULL' : '';
    const { rows } = await this.pool.query(
      `SELECT * FROM ${this.metadata.tableName} WHERE id = $1 ${filter}`,
      [id]
    );
    if (rows.length === 0) return null;
    return this.mapper.toDomain(rows[0] as S);
  }

  async exists(id: string): Promise<boolean> {
    const filter = this.metadata.capabilities.softDelete ? 'AND deleted_at IS NULL' : '';
    const { rows } = await this.pool.query(
      `SELECT 1 FROM ${this.metadata.tableName} WHERE id = $1 ${filter}`,
      [id]
    );
    return rows.length > 0;
  }

  async save(aggregate: T, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    const executor = this.getExecutor(tx);
    
    if (expectedVersion !== undefined && this.metadata.capabilities.optimisticConcurrency) {
      const { rows } = await executor.query(
        `SELECT version FROM ${this.metadata.tableName} WHERE id = $1`,
        [aggregate.id]
      );
      if (rows.length > 0 && rows[0].version !== expectedVersion) {
        throw new ConcurrencyException(`Aggregate version mismatch. Expected ${expectedVersion}, got ${rows[0].version}`);
      }
    }

    const snapshot = this.mapper.toPersistence(aggregate) as any;
    const keys = Object.keys(snapshot);
    const values = Object.values(snapshot);
    
    const setClause = keys.map((k) => `${k} = EXCLUDED.${k}`).join(', ');
    const columns = keys.join(', ');
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

    const query = `
      INSERT INTO ${this.metadata.tableName} (${columns})
      VALUES (${placeholders})
      ON CONFLICT (id) DO UPDATE SET ${setClause}, updated_at = NOW()
    `;

    await executor.query(query, values);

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
    const executor = this.getExecutor(tx);
    if (this.metadata.capabilities.softDelete) {
      await executor.query(
        `UPDATE ${this.metadata.tableName} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [id]
      );
    } else {
      await executor.query(
        `DELETE FROM ${this.metadata.tableName} WHERE id = $1`,
        [id]
      );
    }
  }

  async findMatching(specification: Specification<T>, sort?: SortExpression[], page?: PageRequest): Promise<T[]> {
    const { sql, params } = SqlExpressionCompiler.compile(specification.toExpression(), this.metadata.indexes);
    const filter = this.metadata.capabilities.softDelete ? 'AND deleted_at IS NULL' : '';
    
    let query = `SELECT * FROM ${this.metadata.tableName} WHERE ${sql} ${filter}`;
    
    if (sort && sort.length > 0) {
      for (const s of sort) {
        if (!this.metadata.indexes.includes(s.field)) {
          throw new Error(`SecurityException: Sort field ${s.field} is not indexed.`);
        }
      }
      const order = sort.map(s => `${s.field} ${s.direction}`).join(', ');
      query += ` ORDER BY ${order}`;
    } else {
      query += ` ORDER BY created_at DESC`;
    }

    if (page) {
      if (page.limit !== undefined) {
        params.push(page.limit);
        query += ` LIMIT $${params.length}`;
      }
      if (page.offset !== undefined) {
        params.push(page.offset);
        query += ` OFFSET $${params.length}`;
      }
    }

    const { rows } = await this.pool.query(query, params);
    return rows.map((r: any) => this.mapper.toDomain(r as S));
  }

  async *stream(specification: Specification<T>, sort?: SortExpression[]): AsyncIterable<T> {
    const records = await this.findMatching(specification, sort);
    for (const record of records) {
      yield record;
    }
  }

  async count(specification: Specification<T>): Promise<number> {
    const { sql, params } = SqlExpressionCompiler.compile(specification.toExpression(), this.metadata.indexes);
    const filter = this.metadata.capabilities.softDelete ? 'AND deleted_at IS NULL' : '';
    const query = `SELECT COUNT(*) as count FROM ${this.metadata.tableName} WHERE ${sql} ${filter}`;
    const { rows } = await this.pool.query(query, params);
    return parseInt(rows[0].count, 10);
  }
}
