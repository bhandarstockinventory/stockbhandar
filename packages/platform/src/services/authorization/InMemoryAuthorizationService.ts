import { Permission, Role, DomainError } from '@app/shared';
import { IAuthorizationService } from './IAuthorizationService';

export class InMemoryAuthorizationService implements IAuthorizationService {
  private readonly userRoles = new Map<string, string>();
  private readonly userPermissions = new Map<string, Set<string>>();

  public async grantPermission(userId: string, permission: Permission): Promise<void> {
    const perms = this.userPermissions.get(userId) || new Set();
    perms.add(permission.value);
    this.userPermissions.set(userId, perms);
  }

  public async assignRole(userId: string, role: Role): Promise<void> {
    this.userRoles.set(userId, role.value);
  }

  public async isAuthorized(userId: string, permission: Permission, tenantId: string): Promise<boolean> {
    const roleVal = this.userRoles.get(userId);
    if (roleVal === 'SUPERADMIN' || roleVal === 'OWNER') {
      return true;
    }

    const perms = this.userPermissions.get(userId);
    return perms ? perms.has(permission.value) : false;
  }

  public async hasRole(userId: string, role: Role, tenantId: string): Promise<boolean> {
    const userRole = this.userRoles.get(userId);
    return userRole === role.value;
  }

  public async authorize(userId: string, permission: Permission, tenantId: string): Promise<void> {
    const allowed = await this.isAuthorized(userId, permission, tenantId);
    if (!allowed) {
      throw new DomainError('UNAUTHORIZED', `User is not authorized for permission: ${permission.value}`);
    }
  }
}
