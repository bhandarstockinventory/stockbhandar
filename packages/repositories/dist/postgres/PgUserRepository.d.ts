import { PostgresRepository } from './PostgresRepository';
import { User, IUserRepository } from '@app/identity';
import { IEventStore, IOutbox, Mapper } from '@app/platform';
export declare class UserMapper implements Mapper<User, any> {
    readonly schemaVersion = 1;
    toDomain(raw: any): User;
    toPersistence(aggregate: User): any;
}
export declare class PgUserRepository extends PostgresRepository<User, any> implements IUserRepository {
    constructor(pool: any, eventStore?: IEventStore, outbox?: IOutbox);
    findByPhone(phone: string, tenantId: string): Promise<User | null>;
}
//# sourceMappingURL=PgUserRepository.d.ts.map