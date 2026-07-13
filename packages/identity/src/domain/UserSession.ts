import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { SessionCreated, SessionRevoked } from '../events/UserEvents';

export interface UserSessionState {
  readonly userId: string;
  readonly tenantId: string;
  readonly businessId: string;
  readonly role: string;
  readonly expiresAt: number;
  readonly isRevoked: boolean;
}

export class UserSession implements AggregateRoot<UserSessionState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: UserSessionState
  ) {}

  public userId() { return this._state.userId; }
  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public role() { return this._state.role; }
  public expiresAt() { return this._state.expiresAt; }
  public isRevoked() { return this._state.isRevoked; }

  public static create(
    id: string,
    userId: string,
    tenantId: string,
    businessId: string,
    role: string,
    expiresAt: number,
    createdAt: number
  ): UserSession {
    const session = new UserSession(id, 1, false, createdAt, createdAt, {
      userId,
      tenantId,
      businessId,
      role,
      expiresAt,
      isRevoked: false
    });
    session._domainEvents.push(new SessionCreated(id, userId, tenantId));
    return session;
  }

  public revoke(): void {
    this._state = { ...this._state, isRevoked: true };
    this.version++;
    this._domainEvents.push(new SessionRevoked(this.id, this._state.userId, this._state.tenantId));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
