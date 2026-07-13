import { ITenantRepository } from '../repositories/ITenantRepository';
import { IPlanRepository } from '../repositories/IPlanRepository';
import { ISubscriptionRepository } from '../repositories/ISubscriptionRepository';
import { IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
import { Subscription } from '../domain/Subscription';

export class SubscriptionManager {
  constructor(
    private readonly tenantRepo: ITenantRepository,
    private readonly planRepo: IPlanRepository,
    private readonly subRepo: ISubscriptionRepository,
    private readonly clock: IClock,
    private readonly idGenerator: IIdGenerator,
    private readonly uow: IUnitOfWork
  ) {}

  public async upgradeSubscription(tenantId: string, planId: string, durationDays: number): Promise<void> {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new Error('Tenant not found.');

    const plan = await this.planRepo.findById(planId);
    if (!plan) throw new Error('Plan not found.');

    await this.uow.execute(async (tx) => {
      const newSubId = this.idGenerator.generateUuid();
      const now = this.clock.currentTime().getTime();
      const expiresAt = now + durationDays * 24 * 60 * 60 * 1000;

      // 1. Create and save new Subscription
      const sub = Subscription.purchase(newSubId, tenantId, planId, now, expiresAt, now);
      await this.subRepo.save(sub, undefined, tx);

      // 2. Associate tenant with the new subscription ID
      tenant.associateSubscription(newSubId);
      await this.tenantRepo.save(tenant, undefined, tx);
    });
  }

  public async expireSubscription(tenantId: string): Promise<void> {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant || !tenant.subscriptionId()) return;

    const sub = await this.subRepo.findById(tenant.subscriptionId()!);
    if (!sub) return;

    await this.uow.execute(async (tx) => {
      sub.expire();
      await this.subRepo.save(sub, undefined, tx);
    });
  }
}
