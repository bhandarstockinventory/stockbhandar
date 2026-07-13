import { ITenantRepository } from '../repositories/ITenantRepository';
import { IPlanRepository } from '../repositories/IPlanRepository';
import { ISubscriptionRepository } from '../repositories/ISubscriptionRepository';
import { IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
export declare class SubscriptionManager {
    private readonly tenantRepo;
    private readonly planRepo;
    private readonly subRepo;
    private readonly clock;
    private readonly idGenerator;
    private readonly uow;
    constructor(tenantRepo: ITenantRepository, planRepo: IPlanRepository, subRepo: ISubscriptionRepository, clock: IClock, idGenerator: IIdGenerator, uow: IUnitOfWork);
    upgradeSubscription(tenantId: string, planId: string, durationDays: number): Promise<void>;
    expireSubscription(tenantId: string): Promise<void>;
}
