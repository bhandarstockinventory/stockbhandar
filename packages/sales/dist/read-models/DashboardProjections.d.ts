import { BaseProjection } from '@app/platform';
export interface SalesSummary {
    todaysSales: number;
    todaysOrders: number;
    lowStockCount: number;
}
export declare class SalesSummaryProjection extends BaseProjection {
    private summary;
    constructor();
    handle(event: any): Promise<void>;
    rebuild(): Promise<void>;
    getSummary(): SalesSummary;
}
export declare class TopProductsProjection extends BaseProjection {
    private productSales;
    constructor();
    handle(event: any): Promise<void>;
    rebuild(): Promise<void>;
    getTopProducts(limit?: number): {
        name: string;
        quantity: number;
    }[];
}
export interface SyncStatus {
    isOnline: boolean;
    pendingEvents: number;
    lastSync: number | null;
}
export declare class SyncStatusProjection extends BaseProjection {
    private status;
    constructor();
    handle(event: any): Promise<void>;
    rebuild(): Promise<void>;
    getStatus(): SyncStatus;
}
//# sourceMappingURL=DashboardProjections.d.ts.map