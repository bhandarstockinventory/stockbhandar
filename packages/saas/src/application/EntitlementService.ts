import { IEntitlementService } from './IEntitlementService';
import { ITenantRepository } from '../repositories/ITenantRepository';
import { ISubscriptionRepository } from '../repositories/ISubscriptionRepository';
import { IPlanRepository } from '../repositories/IPlanRepository';
import { TenantSuspendedException } from '../exceptions/Exceptions';
import { EntitlementRules } from '../domain/EntitlementRules';
import { FeatureKey } from '@app/shared';

export class EntitlementService implements IEntitlementService {
  constructor(
    private readonly tenantRepo: ITenantRepository,
    private readonly subRepo: ISubscriptionRepository,
    private readonly planRepo: IPlanRepository
  ) {}

  private async getPlanEntitlements(tenantId: string): Promise<EntitlementRules> {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new Error('Tenant not found.');
    if (tenant.status() === 'SUSPENDED') {
      throw new TenantSuspendedException(tenantId);
    }

    if (!tenant.subscriptionId()) {
      throw new Error('Tenant has no subscription initialized.');
    }

    const sub = await this.subRepo.findById(tenant.subscriptionId()!);
    if (!sub) {
      throw new Error('Subscription records missing.');
    }

    const plan = await this.planRepo.findById(sub.planId());
    if (!plan) throw new Error('Plan not found.');
    return plan.entitlements();
  }

  public async canCreateUser(tenantId: string, currentCount: number): Promise<boolean> {
    if (await this.isReadOnly(tenantId)) return false;
    const ents = await this.getPlanEntitlements(tenantId);
    return currentCount < ents.maxUsers;
  }

  public async canCreateLocation(tenantId: string, currentCount: number): Promise<boolean> {
    if (await this.isReadOnly(tenantId)) return false;
    const ents = await this.getPlanEntitlements(tenantId);
    return currentCount < ents.maxLocations;
  }

  public async canCreateProduct(tenantId: string, currentCount: number): Promise<boolean> {
    if (await this.isReadOnly(tenantId)) return false;
    const ents = await this.getPlanEntitlements(tenantId);
    return currentCount < ents.maxProducts;
  }

  public async isFeatureEnabled(tenantId: string, featureKey: FeatureKey): Promise<boolean> {
    const ents = await this.getPlanEntitlements(tenantId);
    const key = featureKey.value.toLowerCase();
    if (key === 'variants') return ents.allowVariants;
    if (key === 'gst') return ents.allowGST;
    return true;
  }

  public async isReadOnly(tenantId: string): Promise<boolean> {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) return true;
    if (tenant.status() === 'SUSPENDED') return true;

    if (tenant.subscriptionId()) {
      const sub = await this.subRepo.findById(tenant.subscriptionId()!);
      if (sub && (sub.status() === 'EXPIRED' || sub.status() === 'CANCELLED')) {
        return true;
      }
    }
    return false;
  }
}
