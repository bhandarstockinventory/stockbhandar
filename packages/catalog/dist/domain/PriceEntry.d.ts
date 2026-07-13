import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Money } from '@app/shared';
export interface PriceEntryState {
    readonly tenantId: string;
    readonly priceListId: string;
    readonly productId: string;
    readonly variantId: string | null;
    readonly price: Money;
    readonly minimumQuantity: number;
    readonly effectiveFrom: number;
    readonly effectiveTo: number | null;
}
export declare class PriceEntry implements AggregateRoot<PriceEntryState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: PriceEntryState);
    tenantId(): string;
    priceListId(): string;
    productId(): string;
    variantId(): string | null;
    price(): Money;
    minimumQuantity(): number;
    effectiveFrom(): number;
    effectiveTo(): number | null;
    static create(id: string, tenantId: string, priceListId: string, productId: string, variantId: string | null, price: Money, minimumQuantity: number, effectiveFrom: number, effectiveTo: number | null, now: number): PriceEntry;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): PriceEntryState;
    conflictPolicy(): ConflictPolicy;
}
