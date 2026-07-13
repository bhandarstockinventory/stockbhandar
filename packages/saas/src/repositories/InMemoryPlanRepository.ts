import { IPlanRepository } from './IPlanRepository';
import { Plan } from '../domain/Plan';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';

export class InMemoryPlanRepository implements IPlanRepository {
  private readonly plans = new Map<string, Plan>();

  async save(aggregate: Plan, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    this.plans.set(aggregate.id, aggregate);
  }

  async findById(id: string): Promise<Plan | null> {
    return this.plans.get(id) || null;
  }

  async exists(id: string): Promise<boolean> {
    return this.plans.has(id);
  }

  async delete(id: string, tx?: ITransaction): Promise<void> {
    this.plans.delete(id);
  }

  async findDefaultPlan(): Promise<Plan | null> {
    for (const plan of this.plans.values()) {
      if (plan.status() === 'ACTIVE' && plan.name().toLowerCase().includes('starter')) {
        return plan;
      }
    }
    for (const plan of this.plans.values()) {
      if (plan.status() === 'ACTIVE') {
        return plan;
      }
    }
    return null;
  }

  async findMatching(specification: Specification<Plan>, sort?: SortExpression[], page?: PageRequest): Promise<Plan[]> {
    return Array.from(this.plans.values());
  }

  async *stream(specification: Specification<Plan>, sort?: SortExpression[]): AsyncIterable<Plan> {
    for (const p of this.plans.values()) {
      yield p;
    }
  }

  async count(specification: Specification<Plan>): Promise<number> {
    return this.plans.size;
  }
}
