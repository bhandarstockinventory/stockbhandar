import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
import { StockDimensions } from './StockDimensions';
import { NegativeStockEvaluation } from './NegativeStockPolicy';
export interface StockItemState {
    readonly tenantId: string;
    readonly productId: string;
    readonly dimensions: StockDimensions;
    readonly quantity: Quantity;
}
export declare class StockItem implements AggregateRoot<StockItemState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, // UUID
    version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: StockItemState);
    tenantId(): string;
    productId(): string;
    dimensions(): StockDimensions;
    quantity(): Quantity;
    static create(id: string, tenantId: string, productId: string, dimensions: StockDimensions, unit: 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'm' | 'cm', precision: number, now: number): StockItem;
    adjustStock(change: Quantity, evaluation: NegativeStockEvaluation, now: number): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): StockItemState;
    conflictPolicy(): ConflictPolicy;
}
//# sourceMappingURL=StockItem.d.ts.map