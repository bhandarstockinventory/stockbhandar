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
export declare class Plan implements AggregateRoot<PlanState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: PlanState);
    name(): string;
    pricing(): Money;
    billingInterval(): BillingInterval;
    trialDays(): number;
    visibility(): "PUBLIC" | "PRIVATE";
    entitlements(): EntitlementRules;
    status(): "ACTIVE" | "INACTIVE";
    static create(id: string, name: string, pricing: Money, billingInterval: BillingInterval, trialDays: number, visibility: 'PUBLIC' | 'PRIVATE', entitlements: EntitlementRules, createdAt: number): Plan;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): PlanState;
    conflictPolicy(): ConflictPolicy;
}
