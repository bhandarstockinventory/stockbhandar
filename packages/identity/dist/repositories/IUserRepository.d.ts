import { IRepository } from '@app/platform';
import { User } from '../domain/User';
export interface IUserRepository extends IRepository<User> {
    findByPhone(phone: string, tenantId: string): Promise<User | null>;
}
