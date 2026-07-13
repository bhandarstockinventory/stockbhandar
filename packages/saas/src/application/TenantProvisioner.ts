import { ITenantRepository } from '../repositories/ITenantRepository';
import { IPlanRepository } from '../repositories/IPlanRepository';
import { ISubscriptionRepository } from '../repositories/ISubscriptionRepository';
import { IBusinessRepository } from '../repositories/IBusinessRepository';
import { IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
import { Tenant } from '../domain/Tenant';
import { Plan } from '../domain/Plan';
import { Subscription } from '../domain/Subscription';
import { Business } from '../domain/Business';
import { EntitlementRules } from '../domain/EntitlementRules';
import { BillingInterval } from '../domain/BillingInterval';
import { Money } from '@app/shared';

export interface ProvisionResultDTO {
  readonly tenantId: string;
  readonly businessId: string;
  readonly subscriptionId: string;
  readonly planId: string;
}

export class TenantProvisioner {
  constructor(
    private readonly tenantRepo: ITenantRepository,
    private readonly planRepo: IPlanRepository,
    private readonly subRepo: ISubscriptionRepository,
    private readonly businessRepo: IBusinessRepository,
    private readonly clock: IClock,
    private readonly idGenerator: IIdGenerator,
    private readonly uow: IUnitOfWork
  ) {}

  public async provision(businessName: string, legalName: string): Promise<ProvisionResultDTO> {
    const tenantId = this.idGenerator.generateUuid();
    const businessId = this.idGenerator.generateUuid();
    const subId = this.idGenerator.generateUuid();
    const now = this.clock.currentTime().getTime();

    await this.uow.execute(async (tx) => {
      // 1. Find or Create Starter Plan
      let plan = await this.planRepo.findDefaultPlan();
      if (!plan) {
        const generatedPlanId = this.idGenerator.generateUuid();
        plan = Plan.create(
          generatedPlanId,
          'Starter Free Plan',
          Money.fromDecimal(0, 'INR'),
          BillingInterval.monthly(),
          0,
          'PUBLIC',
          new EntitlementRules(2, 1, 2000, false, false),
          now
        );
        await this.planRepo.save(plan, undefined, tx);
      }

      // 2. Create active Starter Subscription
      const sub = Subscription.purchase(subId, tenantId, plan.id, now, now + 365 * 24 * 60 * 60 * 1000, now);
      await this.subRepo.save(sub, undefined, tx);

      // 3. Create Tenant associated with Starter Subscription
      const tenant = Tenant.provision(tenantId, subId, now);
      await this.tenantRepo.save(tenant, undefined, tx);

      // 4. Create Business associated with Tenant
      const business = Business.create(
        businessId,
        tenantId,
        legalName,
        businessName,
        null,
        null,
        'UTC',
        'INR',
        now
      );
      await this.businessRepo.save(business, undefined, tx);
    });

    const activePlan = (await this.planRepo.findDefaultPlan())!;

    return {
      tenantId,
      businessId,
      subscriptionId: subId,
      planId: activePlan.id
    };
  }
}
