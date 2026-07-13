import { IPlanRepository } from './IPlanRepository';
import { Plan } from '../domain/Plan';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryPlanRepository implements IPlanRepository {
    private readonly plans;
    save(aggregate: Plan, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<Plan | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findDefaultPlan(): Promise<Plan | null>;
    findMatching(specification: Specification<Plan>, sort?: SortExpression[], page?: PageRequest): Promise<Plan[]>;
    stream(specification: Specification<Plan>, sort?: SortExpression[]): AsyncIterable<Plan>;
    count(specification: Specification<Plan>): Promise<number>;
}
