import { DbPool } from '../types';
export declare class PgDashboardRepository {
    private pool;
    constructor(pool: DbPool);
    getDashboard(businessId: number): Promise<{
        todaySales: number;
        todayOrders: number;
        todayProfit: number;
        lowStockCount: number;
        topProducts: any[];
    }>;
}
//# sourceMappingURL=PgDashboardRepository.d.ts.map