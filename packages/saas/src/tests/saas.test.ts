import { describe, it, expect } from 'vitest';
import { 
  InMemoryEventStore, 
  InMemoryOutbox, 
  InMemoryUnitOfWork, 
  MockClock, 
  MockIdGenerator
} from '@app/platform';
import { Money, FeatureKey } from '@app/shared';
import { 
  Tenant, 
  Business, 
  Plan, 
  Subscription, 
  EntitlementRules, 
  BillingInterval, 
  TenantProvisioner, 
  SubscriptionManager, 
  EntitlementService, 
  InMemoryTenantRepository, 
  InMemoryBusinessRepository, 
  InMemoryPlanRepository, 
  InMemorySubscriptionRepository,
  TenantSuspendedException
} from '../index';

describe('SaaS Platform (Step 4) Certification', () => {

  async function setup() {
    const eventStore = new InMemoryEventStore();
    const outbox = new InMemoryOutbox();
    const uow = new InMemoryUnitOfWork(eventStore, outbox);
    const clock = new MockClock(new Date('2026-07-14T00:00:00Z'));
    const idGenerator = new MockIdGenerator();

    const tenantRepo = new InMemoryTenantRepository(eventStore, outbox);
    const businessRepo = new InMemoryBusinessRepository();
    const planRepo = new InMemoryPlanRepository();
    const subRepo = new InMemorySubscriptionRepository(eventStore, outbox);

    const provisioner = new TenantProvisioner(
      tenantRepo,
      planRepo,
      subRepo,
      businessRepo,
      clock,
      idGenerator,
      uow
    );

    const manager = new SubscriptionManager(
      tenantRepo,
      planRepo,
      subRepo,
      clock,
      idGenerator,
      uow
    );

    const entitlementService = new EntitlementService(
      tenantRepo,
      subRepo,
      planRepo
    );

    return {
      eventStore,
      outbox,
      uow,
      clock,
      idGenerator,
      tenantRepo,
      businessRepo,
      planRepo,
      subRepo,
      provisioner,
      manager,
      entitlementService
    };
  }

  it('Scenario 1: Full Tenant & Business Provisioning on explicit Starter Plan', async () => {
    const { provisioner, tenantRepo, businessRepo, subRepo, planRepo, eventStore } = await setup();

    // Provision new client
    const dto = await provisioner.provision('Vasco Groceries', 'Vasco Groceries Ltd');

    expect(dto.tenantId).toBe('uuid-1');
    expect(dto.businessId).toBe('uuid-2');
    expect(dto.subscriptionId).toBe('uuid-3');
    expect(dto.planId).toBe('uuid-4');

    // Verify Tenant saved in repository
    const tenant = await tenantRepo.findById(dto.tenantId);
    expect(tenant).not.toBeNull();
    expect(tenant?.status()).toBe('ACTIVE');
    expect(tenant?.subscriptionId()).toBe(dto.subscriptionId);

    // Verify Business profile saved in repository
    const business = await businessRepo.findById(dto.businessId);
    expect(business).not.toBeNull();
    expect(business?.legalName()).toBe('Vasco Groceries Ltd');
    expect(business?.displayName()).toBe('Vasco Groceries');

    // Verify Starter Plan created and saved in repository
    const plan = await planRepo.findById(dto.planId);
    expect(plan).not.toBeNull();
    expect(plan?.name()).toBe('Starter Free Plan');
    expect(plan?.pricing().amount).toBe(0);

    // Verify Subscription created and saved in repository
    const sub = await subRepo.findById(dto.subscriptionId);
    expect(sub).not.toBeNull();
    expect(sub?.status()).toBe('ACTIVE');
    expect(sub?.planId()).toBe(dto.planId);

    // Verify outboxed lifecycle events
    const allEvents = await eventStore.getAllEvents();
    expect(allEvents.some(e => e.eventType === 'TenantProvisioned')).toBe(true);
    expect(allEvents.some(e => e.eventType === 'SubscriptionRenewed')).toBe(true);
  });

  it('Scenario 2: Data-driven Quota Gating, Upgrades, and Read-Only Restrictions', async () => {
    const { 
      provisioner, 
      manager, 
      entitlementService, 
      planRepo, 
      uow, 
      clock,
      tenantRepo
    } = await setup();

    // 1. Provision Vasco Groceries
    const dto = await provisioner.provision('Vasco Groceries', 'Vasco Groceries Ltd');
    const tenantId = dto.tenantId;

    // 2. Starter Quota check (maxUsers: 2, maxLocations: 1, maxProducts: 2000, allowGST: false)
    expect(await entitlementService.canCreateUser(tenantId, 1)).toBe(true);
    expect(await entitlementService.canCreateUser(tenantId, 2)).toBe(false); // Starter User seat count is capped at 2

    expect(await entitlementService.canCreateLocation(tenantId, 0)).toBe(true);
    expect(await entitlementService.canCreateLocation(tenantId, 1)).toBe(false); // Starter Location cap is 1

    expect(await entitlementService.isFeatureEnabled(tenantId, new FeatureKey('gst'))).toBe(false);
    expect(await entitlementService.isReadOnly(tenantId)).toBe(false);

    // 3. Create upgraded Plan
    const growthPlanId = 'growth-plan-uuid';
    await uow.execute(async (tx) => {
      const growthPlan = Plan.create(
        growthPlanId,
        'Growth Retail Plan',
        Money.fromDecimal(499, 'INR'),
        BillingInterval.monthly(),
        0,
        'PUBLIC',
        new EntitlementRules(5, 3, 20000, true, true),
        clock.currentTime().getTime()
      );
      await planRepo.save(growthPlan, undefined, tx);
    });

    // 4. Upgrade Subscription to Growth Plan
    await manager.upgradeSubscription(tenantId, growthPlanId, 30);

    // Verify limits are dynamically elevated
    expect(await entitlementService.canCreateUser(tenantId, 2)).toBe(true); // Now allows up to 5 users
    expect(await entitlementService.canCreateUser(tenantId, 5)).toBe(false);

    expect(await entitlementService.canCreateLocation(tenantId, 1)).toBe(true); // Now allows up to 3 locations
    expect(await entitlementService.canCreateLocation(tenantId, 3)).toBe(false);

    expect(await entitlementService.isFeatureEnabled(tenantId, new FeatureKey('gst'))).toBe(true); // GST is now enabled

    // 5. Subscription Expiry (operational read-only transition)
    await manager.expireSubscription(tenantId);

    // Expiry places workspace in read-only mode for additions, but doesn't crash queries
    expect(await entitlementService.isReadOnly(tenantId)).toBe(true);
    expect(await entitlementService.canCreateUser(tenantId, 1)).toBe(false); // blocked by read-only operational state
  });
});
