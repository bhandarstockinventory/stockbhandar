import { ITenantRepository } from '../repositories/ITenantRepository';
import { IPlanRepository } from '../repositories/IPlanRepository';
import { ISubscriptionRepository } from '../repositories/ISubscriptionRepository';
import { IBusinessRepository } from '../repositories/IBusinessRepository';
import { IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
export interface ProvisionResultDTO {
    readonly tenantId: string;
    readonly businessId: string;
    readonly subscriptionId: string;
    readonly planId: string;
}
export declare class TenantProvisioner {
    private readonly tenantRepo;
    private readonly planRepo;
    private readonly subRepo;
    private readonly businessRepo;
    private readonly clock;
    private readonly idGenerator;
    private readonly uow;
    constructor(tenantRepo: ITenantRepository, planRepo: IPlanRepository, subRepo: ISubscriptionRepository, businessRepo: IBusinessRepository, clock: IClock, idGenerator: IIdGenerator, uow: IUnitOfWork);
    provision(businessName: string, legalName: string): Promise<ProvisionResultDTO>;
}
