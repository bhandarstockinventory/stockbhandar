import { IRepository } from '@app/platform';
import { Subscription } from '../domain/Subscription';
export interface ISubscriptionRepository extends IRepository<Subscription> {
    findByTenantId(tenantId: string): Promise<Subscription | null>;
}
