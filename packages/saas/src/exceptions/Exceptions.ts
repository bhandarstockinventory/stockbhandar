import { DomainError } from '@app/shared';

export class TenantSuspendedException extends DomainError {
  constructor(tenantId: string) {
    super(`Tenant ${tenantId} is suspended. Operations are blocked.`, 'TENANT_SUSPENDED');
  }
}

export class QuotaExceededException extends DomainError {
  constructor(message: string) {
    super(message, 'QUOTA_EXCEEDED');
  }
}

export class ReadOnlyModeException extends DomainError {
  constructor(tenantId: string) {
    super(`Tenant ${tenantId} is in read-only mode due to subscription limits or suspension.`, 'READ_ONLY_MODE');
  }
}
