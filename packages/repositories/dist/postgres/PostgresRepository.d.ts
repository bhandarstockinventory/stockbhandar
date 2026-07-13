import { RepositoryBase } from '../common/RepositoryBase';
import { AggregateRoot, Specification, ITransaction, RepositoryMetadata, SortExpression, PageRequest, IEventStore, IOutbox } from '@app/platform';
import { Mapper } from '@app/platform';
export declare abstract class PostgresRepository<T extends AggregateRoot<any>, S> extends RepositoryBase<T> {
    protected readonly pool: any;
    protected readonly metadata: RepositoryMetadata;
    protected readonly mapper: Mapper<T, S>;
    protected readonly eventStore?: IEventStore | undefined;
    protected readonly outbox?: IOutbox | undefined;
    protected readonly logger?: any | undefined;
    constructor(pool: any, metadata: RepositoryMetadata, mapper: Mapper<T, S>, eventStore?: IEventStore | undefined, outbox?: IOutbox | undefined, logger?: any | undefined);
    protected getExecutor(tx?: ITransaction): any;
    findById(id: string): Promise<T | null>;
    exists(id: string): Promise<boolean>;
    save(aggregate: T, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findMatching(specification: Specification<T>, sort?: SortExpression[], page?: PageRequest): Promise<T[]>;
    stream(specification: Specification<T>, sort?: SortExpression[]): AsyncIterable<T>;
    count(specification: Specification<T>): Promise<number>;
}
//# sourceMappingURL=PostgresRepository.d.ts.map