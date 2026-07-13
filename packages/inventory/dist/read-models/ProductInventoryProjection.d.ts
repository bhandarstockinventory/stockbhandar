import { BaseProjection, DomainEvent } from '@app/platform';
export interface ProductInventoryState {
    productId: string;
    name: string;
    sku?: string;
    category?: string;
    brand?: string;
    availableStock: number;
    reservedStock: number;
    totalStock: number;
    status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}
export declare class ProductInventoryProjection extends BaseProjection {
    private view;
    constructor();
    loadInitialState(products: ProductInventoryState[]): void;
    handle(event: DomainEvent): Promise<void>;
    private recalculateStatus;
    rebuild(): Promise<void>;
    getAll(): ProductInventoryState[];
}
//# sourceMappingURL=ProductInventoryProjection.d.ts.map