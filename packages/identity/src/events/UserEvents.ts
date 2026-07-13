import { DomainEvent } from '@app/shared';

export class UserRegistered extends DomainEvent {
  constructor(
    id: string,
    public readonly tenantId: string,
    public readonly businessId: string,
    public readonly name: string,
    public readonly phone: string,
    public readonly email: string | null,
    public readonly role: string
  ) {
    super('UserRegistered', id, crypto.randomUUID());
  }
}

export class UserDeactivated extends DomainEvent {
  constructor(id: string, public readonly tenantId: string) {
    super('UserDeactivated', id, crypto.randomUUID());
  }
}

export class UserRoleUpdated extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly role: string) {
    super('UserRoleUpdated', id, crypto.randomUUID());
  }
}

export class SessionCreated extends DomainEvent {
  constructor(id: string, public readonly userId: string, public readonly tenantId: string) {
    super('SessionCreated', id, crypto.randomUUID());
  }
}

export class SessionRevoked extends DomainEvent {
  constructor(id: string, public readonly userId: string, public readonly tenantId: string) {
    super('SessionRevoked', id, crypto.randomUUID());
  }
}
