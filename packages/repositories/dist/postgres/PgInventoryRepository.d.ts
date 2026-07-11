import { DbPool } from '../types';
export declare class PgInventoryRepository {
    private pool;
    constructor(pool: DbPool);
    getLocations(businessId: number): Promise<any[]>;
    createMove(data: {
        businessId: number;
        userId: number;
        productId: number;
        qty: number;
        sourceLocationId: number;
        destLocationId: number;
        reference?: string;
    }): Promise<any>;
    getMoves(businessId: number, productId?: number | null, options?: {
        limit?: number;
        offset?: number;
    }): Promise<any[]>;
    adjustStock(businessId: number, userId: number, data: {
        productId: number;
        change: number;
        reason?: string;
    }): Promise<any>;
    /**
     * Direct stock adjustment — used by event handlers.
     * Updates product stock and inserts an inventory_log entry.
     * Does NOT create a full stock_move (no location routing).
     */
    adjustStockDirect(businessId: number, productId: number, change: number, reason: string): Promise<void>;
}
//# sourceMappingURL=PgInventoryRepository.d.ts.map