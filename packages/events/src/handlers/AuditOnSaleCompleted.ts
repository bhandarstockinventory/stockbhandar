import { SaleCompletedEvent } from '../events/SaleCompletedEvent';

export interface ITeamRepoForAudit {
  logActivity(businessId: number, userId: number, action: string, entityType: string | null, entityId: number | null, details: any, ip: string | null): Promise<void>;
}

export function createAuditOnSaleCompleted(teamRepo: ITeamRepoForAudit) {
  return async function AuditOnSaleCompleted(event: SaleCompletedEvent) {
    await teamRepo.logActivity(
      event.businessId,
      event.userId,
      'sale_completed',
      'sale',
      event.saleId,
      {
        total: event.total,
        itemCount: event.items.length,
        isCredit: event.isCredit,
        customerId: event.customerId
      },
      null
    );
  };
}
