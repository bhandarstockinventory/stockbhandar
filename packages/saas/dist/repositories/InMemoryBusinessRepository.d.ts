import { IBusinessRepository } from './IBusinessRepository';
import { Business } from '../domain/Business';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryBusinessRepository implements IBusinessRepository {
    private readonly businesses;
    save(aggregate: Business, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<Business | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findByTenantId(tenantId: string): Promise<Business[]>;
    findMatching(specification: Specification<Business>, sort?: SortExpression[], page?: PageRequest): Promise<Business[]>;
    stream(specification: Specification<Business>, sort?: SortExpression[]): AsyncIterable<Business>;
    count(specification: Specification<Business>): Promise<number>;
}
