import { DbPool, TeamRepository, Logger } from '../types';
export declare class PgTeamRepository implements TeamRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    logActivity(businessId: number, userId: number, action: string, entityType: string | null, entityId: number | null, details: any, ip: string | null): Promise<void>;
    getAuditLogs(businessId: number, limit: number, offset: number, action?: string, userId?: number): Promise<any[]>;
}
//# sourceMappingURL=PgTeamRepository.d.ts.map