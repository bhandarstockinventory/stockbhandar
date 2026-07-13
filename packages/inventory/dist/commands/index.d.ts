import { Command } from '@app/platform';
export interface CreateCatalogProductCommand extends Command {
    type: 'CreateCatalogProduct';
    payload: {
        name: string;
        sku?: string;
        barcode?: string;
        categoryId?: string;
        brandId?: string;
    };
}
export interface UpdateCatalogProductCommand extends Command {
    type: 'UpdateCatalogProduct';
    payload: {
        productId: string;
        updates: {
            name?: string;
            sku?: string;
            barcode?: string;
            categoryId?: string;
            brandId?: string;
        };
    };
}
export interface AdjustStockCommand extends Command {
    type: 'AdjustStock';
    payload: {
        productId: string;
        locationId: string;
        amount: number;
        reason: string;
        referenceId?: string;
    };
}
export interface ReserveStockCommand extends Command {
    type: 'ReserveStock';
    payload: {
        productId: string;
        locationId: string;
        amount: number;
        referenceId: string;
    };
}
//# sourceMappingURL=index.d.ts.map