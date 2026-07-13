import { IEntitlementService } from './IEntitlementService';
import { ITenantRepository } from '../repositories/ITenantRepository';
import { ISubscriptionRepository } from '../repositories/ISubscriptionRepository';
import { IPlanRepository } from '../repositories/IPlanRepository';
import { FeatureKey } from '@app/shared';
export declare class EntitlementService implements IEntitlementService {
    private readonly tenantRepo;
    private readonly subRepo;
    private readonly planRepo;
    constructor(tenantRepo: ITenantRepository, subRepo: ISubscriptionRepository, planRepo: IPlanRepository);
    private getPlanEntitlements;
    canCreateUser(tenantId: string, currentCount: number): Promise<boolean>;
    canCreateLocation(tenantId: string, currentCount: number): Promise<boolean>;
    canCreateProduct(tenantId: string, currentCount: number): Promise<boolean>;
    isFeatureEnabled(tenantId: string, featureKey: FeatureKey): Promise<boolean>;
    isReadOnly(tenantId: string): Promise<boolean>;
}
