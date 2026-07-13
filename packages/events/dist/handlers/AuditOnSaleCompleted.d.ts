import { SaleCompletedEvent } from '../events/SaleCompletedEvent';
export interface ITeamRepoForAudit {
    logActivity(businessId: number, userId: number, action: string, entityType: string | null, entityId: number | null, details: any, ip: string | null): Promise<void>;
}
export declare function createAuditOnSaleCompleted(teamRepo: ITeamRepoForAudit): (event: SaleCompletedEvent) => Promise<void>;
//# sourceMappingURL=AuditOnSaleCompleted.d.ts.map