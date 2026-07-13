import { ISessionRepository } from './ISessionRepository';
import { UserSession } from '../domain/UserSession';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemorySessionRepository implements ISessionRepository {
    private readonly sessions;
    save(aggregate: UserSession, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<UserSession | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findByUserId(userId: string): Promise<UserSession[]>;
    findMatching(specification: Specification<UserSession>, sort?: SortExpression[], page?: PageRequest): Promise<UserSession[]>;
    stream(specification: Specification<UserSession>, sort?: SortExpression[]): AsyncIterable<UserSession>;
    count(specification: Specification<UserSession>): Promise<number>;
}
