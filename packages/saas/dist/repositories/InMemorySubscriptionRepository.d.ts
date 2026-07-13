import { ISubscriptionRepository } from './ISubscriptionRepository';
import { Subscription } from '../domain/Subscription';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemorySubscriptionRepository implements ISubscriptionRepository {
    private readonly eventStore?;
    private readonly outbox?;
    private readonly subscriptions;
    constructor(eventStore?: any | undefined, outbox?: any | undefined);
    save(aggregate: Subscription, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<Subscription | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findByTenantId(tenantId: string): Promise<Subscription | null>;
    findMatching(specification: Specification<Subscription>, sort?: SortExpression[], page?: PageRequest): Promise<Subscription[]>;
    stream(specification: Specification<Subscription>, sort?: SortExpression[]): AsyncIterable<Subscription>;
    count(specification: Specification<Subscription>): Promise<number>;
}
