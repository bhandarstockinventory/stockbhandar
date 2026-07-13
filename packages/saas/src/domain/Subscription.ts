import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { SubscriptionRenewed, SubscriptionGraceStarted, SubscriptionExpired } from '../events/SaasEvents';

export interface SubscriptionState {
  readonly tenantId: string;
  readonly planId: string;
  readonly status: 'ACTIVE' | 'GRACE' | 'EXPIRED' | 'CANCELLED';
  readonly startDate: number;
  readonly endDate: number;
}

export class Subscription implements AggregateRoot<SubscriptionState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: SubscriptionState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public planId() { return this._state.planId; }
  public status() { return this._state.status; }
  public startDate() { return this._state.startDate; }
  public endDate() { return this._state.endDate; }

  public static purchase(
    id: string,
    tenantId: string,
    planId: string,
    startDate: number,
    endDate: number,
    createdAt: number
  ): Subscription {
    const sub = new Subscription(id, 1, false, createdAt, createdAt, {
      tenantId,
      planId,
      status: 'ACTIVE',
      startDate,
      endDate
    });
    sub._domainEvents.push(new SubscriptionRenewed(id, tenantId, endDate));
    return sub;
  }

  public enterGracePeriod(): void {
    this._state = { ...this._state, status: 'GRACE' };
    this.version++;
    this._domainEvents.push(new SubscriptionGraceStarted(this.id, this._state.tenantId));
  }

  public expire(): void {
    this._state = { ...this._state, status: 'EXPIRED' };
    this.version++;
    this._domainEvents.push(new SubscriptionExpired(this.id, this._state.tenantId));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
