import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Role } from '@app/shared';
import { UserRegistered, UserDeactivated, UserRoleUpdated } from '../events/UserEvents';

export interface UserState {
  readonly tenantId: string;
  readonly businessId: string;
  readonly name: string;
  readonly phone: string;
  readonly email: string | null;
  readonly passwordHash: string;
  readonly role: Role;
  readonly isActive: boolean;
}

export class User implements AggregateRoot<UserState> {
  public serverId?: string;
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: UserState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public name() { return this._state.name; }
  public phone() { return this._state.phone; }
  public email() { return this._state.email; }
  public passwordHash() { return this._state.passwordHash; }
  public role() { return this._state.role; }
  public isActive() { return this._state.isActive; }

  public static register(
    id: string,
    tenantId: string,
    businessId: string,
    name: string,
    phone: string,
    email: string | null,
    passwordHash: string,
    role: Role,
    createdAt: number
  ): User {
    const user = new User(id, 1, false, createdAt, createdAt, {
      tenantId,
      businessId,
      name,
      phone,
      email,
      passwordHash,
      role,
      isActive: true
    });
    user._domainEvents.push(new UserRegistered(id, tenantId, businessId, name, phone, email, role.value));
    return user;
  }

  public deactivate(): void {
    this._state = { ...this._state, isActive: false };
    this.version++;
    this._domainEvents.push(new UserDeactivated(this.id, this._state.tenantId));
  }

  public changeRole(newRole: Role): void {
    this._state = { ...this._state, role: newRole };
    this.version++;
    this._domainEvents.push(new UserRoleUpdated(this.id, this._state.tenantId, newRole.value));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
