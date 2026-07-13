import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface PriceListState {
    readonly tenantId: string;
    readonly name: string;
    readonly type: 'RETAIL' | 'WHOLESALE' | 'PROMOTION';
    readonly isActive: boolean;
}
export declare class PriceList implements AggregateRoot<PriceListState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: PriceListState);
    tenantId(): string;
    name(): string;
    type(): "RETAIL" | "WHOLESALE" | "PROMOTION";
    isActive(): boolean;
    static create(id: string, tenantId: string, name: string, type: 'RETAIL' | 'WHOLESALE' | 'PROMOTION', now: number): PriceList;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): {
        tenantId: string;
        name: string;
        type: "RETAIL" | "WHOLESALE" | "PROMOTION";
        isActive: boolean;
    };
    conflictPolicy(): ConflictPolicy;
}
