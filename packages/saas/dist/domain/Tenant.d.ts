import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface TenantState {
    readonly status: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
    readonly subscriptionId: string | null;
}
export declare class Tenant implements AggregateRoot<TenantState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: TenantState);
    status(): "ACTIVE" | "SUSPENDED" | "ARCHIVED";
    subscriptionId(): string | null;
    static provision(id: string, subscriptionId: string, createdAt: number): Tenant;
    associateSubscription(subscriptionId: string): void;
    suspend(): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): {
        status: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
        subscriptionId: string | null;
    };
    conflictPolicy(): ConflictPolicy;
}
