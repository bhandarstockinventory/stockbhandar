import { IntegrationEvent } from './IntegrationEvent';

export interface GoodsReceiptCompletedIntegrationEventPayload {
  readonly grnId: string;
  readonly supplierId: string;
  readonly totalValueDecimal: number;
  readonly purchaseOrderId: string | null;
  readonly businessId: string;
  readonly tenantId: string;
  readonly documentNumber: string;
  readonly items: Array<{
    readonly productId: string;
    readonly quantity: number;
    readonly unitCost: number;
    readonly locationId: string;
  }>;
}

export class GoodsReceiptCompletedIntegrationEvent extends IntegrationEvent {
  constructor(
    id: string,
    public readonly data: GoodsReceiptCompletedIntegrationEventPayload,
    correlationId: string,
    causationId: string,
    tenantId: string,
    businessId: string,
    occurredAt: number = Date.now()
  ) {
    super(
      id,
      'GoodsReceiptCompletedIntegrationEvent',
      {
        eventId: id,
        eventType: 'GoodsReceiptCompletedIntegrationEvent',
        schemaVersion: 1,
        eventVersion: 1,
        occurredAt,
        tenantId,
        correlationId,
        causationId,
        producer: 'procurement',
        aggregateId: data.grnId,
        aggregateType: 'GoodsReceiptCompletedIntegrationEvent',
        aggregateVersion: 1,
        timestamp: occurredAt
      },
      data
    );
  }
}
