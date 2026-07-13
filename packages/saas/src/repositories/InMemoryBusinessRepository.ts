import { IBusinessRepository } from './IBusinessRepository';
import { Business } from '../domain/Business';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryBusinessRepository implements IBusinessRepository {
  private readonly businesses = new Map<string, Business>();

  async save(aggregate: Business, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    this.businesses.set(aggregate.id, aggregate);
  }

  async findById(id: string): Promise<Business | null> {
    return this.businesses.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.businesses.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.businesses.delete(id);
  }

  async findByTenantId(tenantId: string): Promise<Business[]> {
    return Array.from(this.businesses.values()).filter(b => b.tenantId() === tenantId);
  }

  async findMatching(specification: Specification<Business>, sort?: SortExpression[], page?: PageRequest): Promise<Business[]> {
    return Array.from(this.businesses.values());
  }

  async *stream(specification: Specification<Business>, sort?: SortExpression[]): AsyncIterable<Business> {
    for (const b of this.businesses.values()) {
      yield b;
    }
  }

  async count(specification: Specification<Business>): Promise<number> {
    return this.businesses.size;
  }
}
