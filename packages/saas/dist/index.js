"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BillingInterval: () => BillingInterval,
  Business: () => Business,
  EntitlementRules: () => EntitlementRules,
  EntitlementService: () => EntitlementService,
  InMemoryBusinessRepository: () => InMemoryBusinessRepository,
  InMemoryPlanRepository: () => InMemoryPlanRepository,
  InMemorySubscriptionRepository: () => InMemorySubscriptionRepository,
  InMemoryTenantRepository: () => InMemoryTenantRepository,
  Plan: () => Plan,
  QuotaExceededException: () => QuotaExceededException,
  ReadOnlyModeException: () => ReadOnlyModeException,
  Subscription: () => Subscription,
  SubscriptionExpired: () => SubscriptionExpired,
  SubscriptionGraceStarted: () => SubscriptionGraceStarted,
  SubscriptionManager: () => SubscriptionManager,
  SubscriptionRenewed: () => SubscriptionRenewed,
  Tenant: () => Tenant,
  TenantProvisioned: () => TenantProvisioned,
  TenantProvisioner: () => TenantProvisioner,
  TenantSuspended: () => TenantSuspended,
  TenantSuspendedException: () => TenantSuspendedException
});
module.exports = __toCommonJS(index_exports);

// src/domain/EntitlementRules.ts
var import_shared = require("@app/shared");
var EntitlementRules = class _EntitlementRules extends import_shared.ValueObject {
  constructor(maxUsers, maxLocations, maxProducts, allowVariants, allowGST) {
    super();
    this.maxUsers = maxUsers;
    this.maxLocations = maxLocations;
    this.maxProducts = maxProducts;
    this.allowVariants = allowVariants;
    this.allowGST = allowGST;
  }
  maxUsers;
  maxLocations;
  maxProducts;
  allowVariants;
  allowGST;
  static fromJson(json) {
    return new _EntitlementRules(
      json.maxUsers ?? 2,
      json.maxLocations ?? 1,
      json.maxProducts ?? 2e3,
      !!json.allowVariants,
      !!json.allowGST
    );
  }
  toJson() {
    return {
      maxUsers: this.maxUsers,
      maxLocations: this.maxLocations,
      maxProducts: this.maxProducts,
      allowVariants: this.allowVariants,
      allowGST: this.allowGST
    };
  }
};

// src/domain/BillingInterval.ts
var import_shared2 = require("@app/shared");
var BillingInterval = class _BillingInterval extends import_shared2.ValueObject {
  constructor(value) {
    super();
    this.value = value;
  }
  value;
  static monthly() {
    return new _BillingInterval("MONTHLY");
  }
  static yearly() {
    return new _BillingInterval("YEARLY");
  }
};

// src/events/SaasEvents.ts
var import_shared3 = require("@app/shared");
var TenantProvisioned = class extends import_shared3.DomainEvent {
  constructor(id, businessName) {
    super("TenantProvisioned", id, crypto.randomUUID());
    this.businessName = businessName;
  }
  businessName;
};
var TenantSuspended = class extends import_shared3.DomainEvent {
  constructor(id) {
    super("TenantSuspended", id, crypto.randomUUID());
  }
};
var SubscriptionRenewed = class extends import_shared3.DomainEvent {
  constructor(id, tenantId, expiresAt) {
    super("SubscriptionRenewed", id, crypto.randomUUID());
    this.tenantId = tenantId;
    this.expiresAt = expiresAt;
  }
  tenantId;
  expiresAt;
};
var SubscriptionGraceStarted = class extends import_shared3.DomainEvent {
  constructor(id, tenantId) {
    super("SubscriptionGraceStarted", id, crypto.randomUUID());
    this.tenantId = tenantId;
  }
  tenantId;
};
var SubscriptionExpired = class extends import_shared3.DomainEvent {
  constructor(id, tenantId) {
    super("SubscriptionExpired", id, crypto.randomUUID());
    this.tenantId = tenantId;
  }
  tenantId;
};

// src/domain/Tenant.ts
var Tenant = class _Tenant {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  status() {
    return this._state.status;
  }
  subscriptionId() {
    return this._state.subscriptionId;
  }
  static provision(id, subscriptionId, createdAt) {
    const tenant = new _Tenant(id, 1, false, createdAt, createdAt, {
      status: "ACTIVE",
      subscriptionId
    });
    tenant._domainEvents.push(new TenantProvisioned(id, "New Tenant"));
    return tenant;
  }
  associateSubscription(subscriptionId) {
    this._state = { ...this._state, subscriptionId };
    this.version++;
  }
  suspend() {
    this._state = { ...this._state, status: "SUSPENDED" };
    this.version++;
    this._domainEvents.push(new TenantSuspended(this.id));
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/Business.ts
var Business = class _Business {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  tenantId() {
    return this._state.tenantId;
  }
  legalName() {
    return this._state.legalName;
  }
  displayName() {
    return this._state.displayName;
  }
  gstin() {
    return this._state.gstin;
  }
  address() {
    return this._state.address;
  }
  timezone() {
    return this._state.timezone;
  }
  currency() {
    return this._state.currency;
  }
  static create(id, tenantId, legalName, displayName, gstin, address, timezone, currency, createdAt) {
    return new _Business(id, 1, false, createdAt, createdAt, {
      tenantId,
      legalName,
      displayName,
      gstin,
      address,
      timezone,
      currency
    });
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/Plan.ts
var Plan = class _Plan {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  name() {
    return this._state.name;
  }
  pricing() {
    return this._state.pricing;
  }
  billingInterval() {
    return this._state.billingInterval;
  }
  trialDays() {
    return this._state.trialDays;
  }
  visibility() {
    return this._state.visibility;
  }
  entitlements() {
    return this._state.entitlements;
  }
  status() {
    return this._state.status;
  }
  static create(id, name, pricing, billingInterval, trialDays, visibility, entitlements, createdAt) {
    return new _Plan(id, 1, false, createdAt, createdAt, {
      name,
      pricing,
      billingInterval,
      trialDays,
      visibility,
      entitlements,
      status: "ACTIVE"
    });
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/Subscription.ts
var Subscription = class _Subscription {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  tenantId() {
    return this._state.tenantId;
  }
  planId() {
    return this._state.planId;
  }
  status() {
    return this._state.status;
  }
  startDate() {
    return this._state.startDate;
  }
  endDate() {
    return this._state.endDate;
  }
  static purchase(id, tenantId, planId, startDate, endDate, createdAt) {
    const sub = new _Subscription(id, 1, false, createdAt, createdAt, {
      tenantId,
      planId,
      status: "ACTIVE",
      startDate,
      endDate
    });
    sub._domainEvents.push(new SubscriptionRenewed(id, tenantId, endDate));
    return sub;
  }
  enterGracePeriod() {
    this._state = { ...this._state, status: "GRACE" };
    this.version++;
    this._domainEvents.push(new SubscriptionGraceStarted(this.id, this._state.tenantId));
  }
  expire() {
    this._state = { ...this._state, status: "EXPIRED" };
    this.version++;
    this._domainEvents.push(new SubscriptionExpired(this.id, this._state.tenantId));
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/exceptions/Exceptions.ts
var import_shared4 = require("@app/shared");
var TenantSuspendedException = class extends import_shared4.DomainError {
  constructor(tenantId) {
    super(`Tenant ${tenantId} is suspended. Operations are blocked.`, "TENANT_SUSPENDED");
  }
};
var QuotaExceededException = class extends import_shared4.DomainError {
  constructor(message) {
    super(message, "QUOTA_EXCEEDED");
  }
};
var ReadOnlyModeException = class extends import_shared4.DomainError {
  constructor(tenantId) {
    super(`Tenant ${tenantId} is in read-only mode due to subscription limits or suspension.`, "READ_ONLY_MODE");
  }
};

// src/repositories/InMemoryTenantRepository.ts
var InMemoryTenantRepository = class {
  constructor(eventStore, outbox) {
    this.eventStore = eventStore;
    this.outbox = outbox;
  }
  eventStore;
  outbox;
  tenants = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0 && aggregate.version !== expectedVersion) {
      throw new Error("ConcurrencyException");
    }
    this.tenants.set(aggregate.id, aggregate);
    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map((e) => ({
        id: e.id,
        tenantId: aggregate.id,
        aggregateId: e.aggregateId,
        aggregateType: "Tenant",
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map((e) => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: "PENDING",
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }
  async findById(id) {
    return this.tenants.get(id) || null;
  }
  async exists(id) {
    return this.tenants.has(id);
  }
  async delete(id, tx) {
    this.tenants.delete(id);
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.tenants.values());
  }
  async *stream(specification, sort) {
    for (const t of this.tenants.values()) {
      yield t;
    }
  }
  async count(specification) {
    return this.tenants.size;
  }
};

// src/repositories/InMemoryBusinessRepository.ts
var InMemoryBusinessRepository = class {
  businesses = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    this.businesses.set(aggregate.id, aggregate);
  }
  async findById(id) {
    return this.businesses.get(id) || null;
  }
  async exists(id) {
    return this.businesses.has(id);
  }
  async delete(id, tx) {
    this.businesses.delete(id);
  }
  async findByTenantId(tenantId) {
    return Array.from(this.businesses.values()).filter((b) => b.tenantId() === tenantId);
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.businesses.values());
  }
  async *stream(specification, sort) {
    for (const b of this.businesses.values()) {
      yield b;
    }
  }
  async count(specification) {
    return this.businesses.size;
  }
};

// src/repositories/InMemoryPlanRepository.ts
var InMemoryPlanRepository = class {
  plans = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    this.plans.set(aggregate.id, aggregate);
  }
  async findById(id) {
    return this.plans.get(id) || null;
  }
  async exists(id) {
    return this.plans.has(id);
  }
  async delete(id, tx) {
    this.plans.delete(id);
  }
  async findDefaultPlan() {
    for (const plan of this.plans.values()) {
      if (plan.status() === "ACTIVE" && plan.name().toLowerCase().includes("starter")) {
        return plan;
      }
    }
    for (const plan of this.plans.values()) {
      if (plan.status() === "ACTIVE") {
        return plan;
      }
    }
    return null;
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.plans.values());
  }
  async *stream(specification, sort) {
    for (const p of this.plans.values()) {
      yield p;
    }
  }
  async count(specification) {
    return this.plans.size;
  }
};

// src/repositories/InMemorySubscriptionRepository.ts
var InMemorySubscriptionRepository = class {
  constructor(eventStore, outbox) {
    this.eventStore = eventStore;
    this.outbox = outbox;
  }
  eventStore;
  outbox;
  subscriptions = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    this.subscriptions.set(aggregate.id, aggregate);
    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map((e) => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: "Subscription",
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map((e) => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: "PENDING",
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }
  async findById(id) {
    return this.subscriptions.get(id) || null;
  }
  async exists(id) {
    return this.subscriptions.has(id);
  }
  async delete(id, tx) {
    this.subscriptions.delete(id);
  }
  async findByTenantId(tenantId) {
    for (const sub of this.subscriptions.values()) {
      if (sub.tenantId() === tenantId) {
        return sub;
      }
    }
    return null;
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.subscriptions.values());
  }
  async *stream(specification, sort) {
    for (const s of this.subscriptions.values()) {
      yield s;
    }
  }
  async count(specification) {
    return this.subscriptions.size;
  }
};

// src/application/EntitlementService.ts
var EntitlementService = class {
  constructor(tenantRepo, subRepo, planRepo) {
    this.tenantRepo = tenantRepo;
    this.subRepo = subRepo;
    this.planRepo = planRepo;
  }
  tenantRepo;
  subRepo;
  planRepo;
  async getPlanEntitlements(tenantId) {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new Error("Tenant not found.");
    if (tenant.status() === "SUSPENDED") {
      throw new TenantSuspendedException(tenantId);
    }
    if (!tenant.subscriptionId()) {
      throw new Error("Tenant has no subscription initialized.");
    }
    const sub = await this.subRepo.findById(tenant.subscriptionId());
    if (!sub) {
      throw new Error("Subscription records missing.");
    }
    const plan = await this.planRepo.findById(sub.planId());
    if (!plan) throw new Error("Plan not found.");
    return plan.entitlements();
  }
  async canCreateUser(tenantId, currentCount) {
    if (await this.isReadOnly(tenantId)) return false;
    const ents = await this.getPlanEntitlements(tenantId);
    return currentCount < ents.maxUsers;
  }
  async canCreateLocation(tenantId, currentCount) {
    if (await this.isReadOnly(tenantId)) return false;
    const ents = await this.getPlanEntitlements(tenantId);
    return currentCount < ents.maxLocations;
  }
  async canCreateProduct(tenantId, currentCount) {
    if (await this.isReadOnly(tenantId)) return false;
    const ents = await this.getPlanEntitlements(tenantId);
    return currentCount < ents.maxProducts;
  }
  async isFeatureEnabled(tenantId, featureKey) {
    const ents = await this.getPlanEntitlements(tenantId);
    const key = featureKey.value.toLowerCase();
    if (key === "variants") return ents.allowVariants;
    if (key === "gst") return ents.allowGST;
    return true;
  }
  async isReadOnly(tenantId) {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) return true;
    if (tenant.status() === "SUSPENDED") return true;
    if (tenant.subscriptionId()) {
      const sub = await this.subRepo.findById(tenant.subscriptionId());
      if (sub && (sub.status() === "EXPIRED" || sub.status() === "CANCELLED")) {
        return true;
      }
    }
    return false;
  }
};

// src/application/TenantProvisioner.ts
var import_shared5 = require("@app/shared");
var TenantProvisioner = class {
  constructor(tenantRepo, planRepo, subRepo, businessRepo, clock, idGenerator, uow) {
    this.tenantRepo = tenantRepo;
    this.planRepo = planRepo;
    this.subRepo = subRepo;
    this.businessRepo = businessRepo;
    this.clock = clock;
    this.idGenerator = idGenerator;
    this.uow = uow;
  }
  tenantRepo;
  planRepo;
  subRepo;
  businessRepo;
  clock;
  idGenerator;
  uow;
  async provision(businessName, legalName) {
    const tenantId = this.idGenerator.generateUuid();
    const businessId = this.idGenerator.generateUuid();
    const subId = this.idGenerator.generateUuid();
    const now = this.clock.currentTime().getTime();
    await this.uow.execute(async (tx) => {
      let plan = await this.planRepo.findDefaultPlan();
      if (!plan) {
        const generatedPlanId = this.idGenerator.generateUuid();
        plan = Plan.create(
          generatedPlanId,
          "Starter Free Plan",
          import_shared5.Money.fromDecimal(0, "INR"),
          BillingInterval.monthly(),
          0,
          "PUBLIC",
          new EntitlementRules(2, 1, 2e3, false, false),
          now
        );
        await this.planRepo.save(plan, void 0, tx);
      }
      const sub = Subscription.purchase(subId, tenantId, plan.id, now, now + 365 * 24 * 60 * 60 * 1e3, now);
      await this.subRepo.save(sub, void 0, tx);
      const tenant = Tenant.provision(tenantId, subId, now);
      await this.tenantRepo.save(tenant, void 0, tx);
      const business = Business.create(
        businessId,
        tenantId,
        legalName,
        businessName,
        null,
        null,
        "UTC",
        "INR",
        now
      );
      await this.businessRepo.save(business, void 0, tx);
    });
    const activePlan = await this.planRepo.findDefaultPlan();
    return {
      tenantId,
      businessId,
      subscriptionId: subId,
      planId: activePlan.id
    };
  }
};

// src/application/SubscriptionManager.ts
var SubscriptionManager = class {
  constructor(tenantRepo, planRepo, subRepo, clock, idGenerator, uow) {
    this.tenantRepo = tenantRepo;
    this.planRepo = planRepo;
    this.subRepo = subRepo;
    this.clock = clock;
    this.idGenerator = idGenerator;
    this.uow = uow;
  }
  tenantRepo;
  planRepo;
  subRepo;
  clock;
  idGenerator;
  uow;
  async upgradeSubscription(tenantId, planId, durationDays) {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new Error("Tenant not found.");
    const plan = await this.planRepo.findById(planId);
    if (!plan) throw new Error("Plan not found.");
    await this.uow.execute(async (tx) => {
      const newSubId = this.idGenerator.generateUuid();
      const now = this.clock.currentTime().getTime();
      const expiresAt = now + durationDays * 24 * 60 * 60 * 1e3;
      const sub = Subscription.purchase(newSubId, tenantId, planId, now, expiresAt, now);
      await this.subRepo.save(sub, void 0, tx);
      tenant.associateSubscription(newSubId);
      await this.tenantRepo.save(tenant, void 0, tx);
    });
  }
  async expireSubscription(tenantId) {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant || !tenant.subscriptionId()) return;
    const sub = await this.subRepo.findById(tenant.subscriptionId());
    if (!sub) return;
    await this.uow.execute(async (tx) => {
      sub.expire();
      await this.subRepo.save(sub, void 0, tx);
    });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BillingInterval,
  Business,
  EntitlementRules,
  EntitlementService,
  InMemoryBusinessRepository,
  InMemoryPlanRepository,
  InMemorySubscriptionRepository,
  InMemoryTenantRepository,
  Plan,
  QuotaExceededException,
  ReadOnlyModeException,
  Subscription,
  SubscriptionExpired,
  SubscriptionGraceStarted,
  SubscriptionManager,
  SubscriptionRenewed,
  Tenant,
  TenantProvisioned,
  TenantProvisioner,
  TenantSuspended,
  TenantSuspendedException
});
