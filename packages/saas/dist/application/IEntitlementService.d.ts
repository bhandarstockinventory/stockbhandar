import { FeatureKey } from '@app/shared';
export interface IEntitlementService {
    canCreateUser(tenantId: string, currentCount: number): Promise<boolean>;
    canCreateLocation(tenantId: string, currentCount: number): Promise<boolean>;
    canCreateProduct(tenantId: string, currentCount: number): Promise<boolean>;
    isFeatureEnabled(tenantId: string, featureKey: FeatureKey): Promise<boolean>;
    isReadOnly(tenantId: string): Promise<boolean>;
}
