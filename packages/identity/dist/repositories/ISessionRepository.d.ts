import { IRepository } from '@app/platform';
import { UserSession } from '../domain/UserSession';
export interface ISessionRepository extends IRepository<UserSession> {
    findByUserId(userId: string): Promise<UserSession[]>;
}
