import { BaseProjection } from '@app/platform';
export interface POSProduct {
    id: string;
    name: string;
    price: number;
    availableStock: number;
    barcode?: string;
}
export declare class POSCatalogProjection extends BaseProjection {
    private products;
    constructor();
    loadInitialState(products: POSProduct[]): void;
    handle(event: any): Promise<void>;
    getAll(): POSProduct[];
    getById(id: string): POSProduct | undefined;
    search(query: string): POSProduct[];
    rebuild(): Promise<void>;
}
//# sourceMappingURL=POSCatalogProjection.d.ts.map