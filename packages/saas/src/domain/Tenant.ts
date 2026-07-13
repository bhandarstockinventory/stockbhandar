import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { TenantProvisioned, TenantSuspended } from '../events/SaasEvents';

export interface TenantState {
  readonly status: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
  readonly subscriptionId: string | null;
}

export class Tenant implements AggregateRoot<TenantState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: TenantState
  ) {}

  public status() { return this._state.status; }
  public subscriptionId() { return this._state.subscriptionId; }

  public static provision(id: string, subscriptionId: string, createdAt: number): Tenant {
    const tenant = new Tenant(id, 1, false, createdAt, createdAt, {
      status: 'ACTIVE',
      subscriptionId
    });
    tenant._domainEvents.push(new TenantProvisioned(id, 'New Tenant'));
    return tenant;
  }

  public associateSubscription(subscriptionId: string): void {
    this._state = { ...this._state, subscriptionId };
    this.version++;
  }

  public suspend(): void {
    this._state = { ...this._state, status: 'SUSPENDED' };
    this.version++;
    this._domainEvents.push(new TenantSuspended(this.id));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
