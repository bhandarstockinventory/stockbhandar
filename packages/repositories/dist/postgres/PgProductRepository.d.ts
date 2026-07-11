import { DbPool } from '../types';
export declare class PgProductRepository {
    private pool;
    constructor(pool: DbPool);
    findAll(businessId: number, options?: {
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: string;
        status?: string;
        category?: string;
        search?: string;
        lowStock?: boolean;
    }): Promise<{
        products: any[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findById(id: number, businessId: number): Promise<any>;
    findByBarcode(barcode: string, businessId: number): Promise<any>;
    search(query: string, businessId: number): Promise<any[]>;
    getCategories(businessId: number): Promise<any[]>;
    getStats(businessId: number): Promise<any>;
    create(data: {
        businessId: number;
        name: string;
        sku?: string | null;
        barcode?: string | null;
        price: number;
        costPrice?: number;
        gstPercent?: number;
        stock?: number;
        lowStockThreshold?: number;
        category?: string;
        productType?: string;
        weight?: number;
        volume?: number;
        description?: string | null;
        internalNotes?: string | null;
        reference?: string | null;
        tags?: string | null;
        trackInventory?: boolean;
        status?: string;
        hsnCode?: string | null;
        unit?: string;
        allowFractions?: boolean;
        imageUrl?: string | null;
        sortOrder?: number;
    }): Promise<any>;
    update(id: number, businessId: number, fields: Record<string, any>): Promise<any>;
    bulkUpdateStatus(ids: number[], businessId: number, status: string): Promise<number>;
    bulkDelete(ids: number[], businessId: number): Promise<number>;
    delete(id: number, businessId: number): Promise<boolean>;
}
//# sourceMappingURL=PgProductRepository.d.ts.map