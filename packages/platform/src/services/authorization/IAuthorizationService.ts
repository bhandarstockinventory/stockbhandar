import { Permission, Role } from '@app/shared';

export interface IAuthorizationService {
  isAuthorized(userId: string, permission: Permission, tenantId: string): Promise<boolean>;
  hasRole(userId: string, role: Role, tenantId: string): Promise<boolean>;
  authorize(userId: string, permission: Permission, tenantId: string): Promise<void>;
}
