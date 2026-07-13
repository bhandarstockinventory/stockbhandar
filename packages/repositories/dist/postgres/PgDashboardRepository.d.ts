import { DbPool, Logger } from '../types';
export declare class PgDashboardRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    getDashboard(businessId: number): Promise<{
        todaySales: number;
        todayOrders: number;
        todayProfit: number;
        lowStockCount: number;
        topProducts: any[];
    }>;
}
//# sourceMappingURL=PgDashboardRepository.d.ts.map