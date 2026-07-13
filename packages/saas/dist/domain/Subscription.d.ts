import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface SubscriptionState {
    readonly tenantId: string;
    readonly planId: string;
    readonly status: 'ACTIVE' | 'GRACE' | 'EXPIRED' | 'CANCELLED';
    readonly startDate: number;
    readonly endDate: number;
}
export declare class Subscription implements AggregateRoot<SubscriptionState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: SubscriptionState);
    tenantId(): string;
    planId(): string;
    status(): "ACTIVE" | "GRACE" | "EXPIRED" | "CANCELLED";
    startDate(): number;
    endDate(): number;
    static purchase(id: string, tenantId: string, planId: string, startDate: number, endDate: number, createdAt: number): Subscription;
    enterGracePeriod(): void;
    expire(): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): {
        tenantId: string;
        planId: string;
        status: "ACTIVE" | "GRACE" | "EXPIRED" | "CANCELLED";
        startDate: number;
        endDate: number;
    };
    conflictPolicy(): ConflictPolicy;
}
