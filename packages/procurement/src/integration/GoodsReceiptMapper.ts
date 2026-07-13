import { IIntegrationEventMapper, IntegrationEvent, GoodsReceiptCompletedIntegrationEvent } from '@app/integration';
import { GoodsReceiptCompleted as GoodsReceiptCompletedDomainEvent } from '../events/ProcurementEvents';

export class GoodsReceiptMapper implements IIntegrationEventMapper {
  public canMap(domainEvent: any): boolean {
    return domainEvent instanceof GoodsReceiptCompletedDomainEvent;
  }

  public map(domainEvent: any): IntegrationEvent {
    if (!this.canMap(domainEvent)) {
      throw new Error(`Cannot map event type ${domainEvent.constructor.name}`);
    }

    const event = domainEvent as GoodsReceiptCompletedDomainEvent;
    
    return new GoodsReceiptCompletedIntegrationEvent(
      event.eventId,
      {
        grnId: event.grnId,
        supplierId: event.supplierId,
        totalValueDecimal: event.totalValueDecimal,
        purchaseOrderId: event.purchaseOrderId,
        businessId: event.businessId,
        tenantId: event.tenantId,
        documentNumber: event.documentNumber,
        items: event.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost,
          locationId: item.locationId
        }))
      },
      event.metadata.correlationId || event.eventId,
      event.metadata.causationId || event.eventId,
      event.tenantId,
      event.businessId,
      event.occurredAt.getTime()
    );
  }

  public supportedVersion(): number {
    return 1;
  }
}
