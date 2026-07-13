import { ISessionRepository } from './ISessionRepository';
import { UserSession } from '../domain/UserSession';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemorySessionRepository implements ISessionRepository {
  private readonly sessions = new Map<string, UserSession>();

  async save(aggregate: UserSession, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    if (expectedVersion !== undefined) {
      const existing = this.sessions.get(aggregate.id);
      if (existing && existing.version !== expectedVersion) {
        throw new Error('ConcurrencyException');
      }
    }
    this.sessions.set(aggregate.id, aggregate);
  }

  async findById(id: string): Promise<UserSession | null> {
    return this.sessions.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.sessions.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.sessions.delete(id);
  }

  async findByUserId(userId: string): Promise<UserSession[]> {
    const list: UserSession[] = [];
    for (const session of this.sessions.values()) {
      if (session.userId() === userId) {
        list.push(session);
      }
    }
    return list;
  }

  async findMatching(specification: Specification<UserSession>, sort?: SortExpression[], page?: PageRequest): Promise<UserSession[]> {
    let list = Array.from(this.sessions.values());
    const filterFn = (item: any) => {
      const expr = specification.toExpression();
      const evaluate = (e: any): boolean => {
        if (e.operator === 'AND') return evaluate(e.left) && evaluate(e.right);
        if (e.operator === 'OR') return evaluate(e.left) || evaluate(e.right);
        if (e.operator === 'NOT') return !evaluate(e.left);
        const val = item[e.field];
        if (e.operator === 'EQ') return val === e.value;
        if (e.operator === 'NEQ') return val !== e.value;
        return false;
      };
      return evaluate(expr);
    };
    list = list.filter(filterFn);
    return list;
  }

  async *stream(specification: Specification<UserSession>, sort?: SortExpression[]): AsyncIterable<UserSession> {
    const results = await this.findMatching(specification, sort);
    for (const r of results) {
      yield r;
    }
  }

  async count(specification: Specification<UserSession>): Promise<number> {
    const results = await this.findMatching(specification);
    return results.length;
  }
}
