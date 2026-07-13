import { DomainEvent } from '@app/shared';

export class TenantProvisioned extends DomainEvent {
  constructor(id: string, public readonly businessName: string) {
    super('TenantProvisioned', id, crypto.randomUUID());
  }
}

export class TenantSuspended extends DomainEvent {
  constructor(id: string) {
    super('TenantSuspended', id, crypto.randomUUID());
  }
}

export class SubscriptionRenewed extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly expiresAt: number) {
    super('SubscriptionRenewed', id, crypto.randomUUID());
  }
}

export class SubscriptionGraceStarted extends DomainEvent {
  constructor(id: string, public readonly tenantId: string) {
    super('SubscriptionGraceStarted', id, crypto.randomUUID());
  }
}

export class SubscriptionExpired extends DomainEvent {
  constructor(id: string, public readonly tenantId: string) {
    super('SubscriptionExpired', id, crypto.randomUUID());
  }
}
