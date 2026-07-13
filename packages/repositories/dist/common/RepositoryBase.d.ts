import { IRepository, AggregateRoot, Specification, ITransaction, SortExpression, PageRequest } from '@app/platform';
export declare abstract class RepositoryBase<T extends AggregateRoot<any>> implements IRepository<T> {
    abstract save(aggregate: T, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    abstract findById(id: string): Promise<T | null>;
    abstract exists(id: string): Promise<boolean>;
    abstract delete(id: string, tx?: ITransaction): Promise<void>;
    abstract findMatching(specification: Specification<T>, sort?: SortExpression[], page?: PageRequest): Promise<T[]>;
    abstract stream(specification: Specification<T>, sort?: SortExpression[]): AsyncIterable<T>;
    abstract count(specification: Specification<T>): Promise<number>;
}
//# sourceMappingURL=RepositoryBase.d.ts.map