import { Role, Permission } from '@app/shared';

export interface ITenantContext {
  readonly tenantId: string;
  readonly businessId: string;
  readonly storeId?: string;
  readonly locationId?: string;
  readonly registerId?: string;
  readonly terminalId?: string;
  readonly deviceId?: string;
  readonly userId: string;
  readonly roles: ReadonlyArray<Role>;
  readonly permissions: ReadonlyArray<Permission>;
  readonly locale: string;
  readonly timezone: string;
  readonly currency: string;
  readonly requestId: string;
  readonly correlationId: string;
}
