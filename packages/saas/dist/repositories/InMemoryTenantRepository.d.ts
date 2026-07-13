import { ITenantRepository } from './ITenantRepository';
import { Tenant } from '../domain/Tenant';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryTenantRepository implements ITenantRepository {
    private readonly eventStore?;
    private readonly outbox?;
    private readonly tenants;
    constructor(eventStore?: any | undefined, outbox?: any | undefined);
    save(aggregate: Tenant, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<Tenant | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findMatching(specification: Specification<Tenant>, sort?: SortExpression[], page?: PageRequest): Promise<Tenant[]>;
    stream(specification: Specification<Tenant>, sort?: SortExpression[]): AsyncIterable<Tenant>;
    count(specification: Specification<Tenant>): Promise<number>;
}
