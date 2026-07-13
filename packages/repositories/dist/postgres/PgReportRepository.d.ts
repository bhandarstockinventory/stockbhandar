import { DbPool, ReportRepository, Logger } from '../types';
export declare class PgReportRepository implements ReportRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    getDailySaleData(businessId: number, sessionId: number): Promise<any>;
}
//# sourceMappingURL=PgReportRepository.d.ts.map