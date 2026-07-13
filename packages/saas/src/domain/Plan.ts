import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Money } from '@app/shared';
import { EntitlementRules } from './EntitlementRules';
import { BillingInterval } from './BillingInterval';

export interface PlanState {
  readonly name: string;
  readonly pricing: Money;
  readonly billingInterval: BillingInterval;
  readonly trialDays: number;
  readonly visibility: 'PUBLIC' | 'PRIVATE';
  readonly entitlements: EntitlementRules;
  readonly status: 'ACTIVE' | 'INACTIVE';
}

export class Plan implements AggregateRoot<PlanState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: PlanState
  ) {}

  public name() { return this._state.name; }
  public pricing() { return this._state.pricing; }
  public billingInterval() { return this._state.billingInterval; }
  public trialDays() { return this._state.trialDays; }
  public visibility() { return this._state.visibility; }
  public entitlements() { return this._state.entitlements; }
  public status() { return this._state.status; }

  public static create(
    id: string,
    name: string,
    pricing: Money,
    billingInterval: BillingInterval,
    trialDays: number,
    visibility: 'PUBLIC' | 'PRIVATE',
    entitlements: EntitlementRules,
    createdAt: number
  ): Plan {
    return new Plan(id, 1, false, createdAt, createdAt, {
      name,
      pricing,
      billingInterval,
      trialDays,
      visibility,
      entitlements,
      status: 'ACTIVE'
    });
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): PlanState { 
    return { ...this._state };
  }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
