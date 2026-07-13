import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface BusinessState {
    readonly tenantId: string;
    readonly legalName: string;
    readonly displayName: string;
    readonly gstin: string | null;
    readonly address: string | null;
    readonly timezone: string;
    readonly currency: string;
}
export declare class Business implements AggregateRoot<BusinessState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: BusinessState);
    tenantId(): string;
    legalName(): string;
    displayName(): string;
    gstin(): string | null;
    address(): string | null;
    timezone(): string;
    currency(): string;
    static create(id: string, tenantId: string, legalName: string, displayName: string, gstin: string | null, address: string | null, timezone: string, currency: string, createdAt: number): Business;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): {
        tenantId: string;
        legalName: string;
        displayName: string;
        gstin: string | null;
        address: string | null;
        timezone: string;
        currency: string;
    };
    conflictPolicy(): ConflictPolicy;
}
