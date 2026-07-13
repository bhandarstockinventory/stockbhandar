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
export declare class GoodsReceiptCompletedIntegrationEvent extends IntegrationEvent {
    readonly data: GoodsReceiptCompletedIntegrationEventPayload;
    constructor(id: string, data: GoodsReceiptCompletedIntegrationEventPayload, correlationId: string, causationId: string, tenantId: string, businessId: string, occurredAt?: number);
}
