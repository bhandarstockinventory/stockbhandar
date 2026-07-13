import { DomainEvent } from '@app/shared';

// Helper to construct versioned metadata
function createMetadata(aggregateId: string, eventId: string, aggregateType: string, version: number) {
  return {
    eventId,
    aggregateId,
    aggregateType,
    aggregateVersion: version,
    correlationId: eventId,
    causationId: eventId,
    timestamp: Date.now(),
    schemaVersion: 1,
    eventVersion: 1,
    producedBy: 'procurement'
  };
}

// Supplier Events
export class SupplierCreated extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly name: string, eventId: string) {
    super('SupplierCreated', id, eventId, new Date(), createMetadata(id, eventId, 'Supplier', 1));
  }
}

export class SupplierLiabilityRecorded extends DomainEvent {
  constructor(id: string, public readonly amountDecimal: number, public readonly referenceId: string, eventId: string) {
    super('SupplierLiabilityRecorded', id, eventId, new Date(), createMetadata(id, eventId, 'Supplier', 1));
  }
}

export class SupplierPaymentRecorded extends DomainEvent {
  constructor(id: string, public readonly amountDecimal: number, public readonly referenceId: string, eventId: string) {
    super('SupplierPaymentRecorded', id, eventId, new Date(), createMetadata(id, eventId, 'Supplier', 1));
  }
}

// Purchase Order Events
export class PurchaseOrderCreated extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly supplierId: string, public readonly documentNumber: string, eventId: string) {
    super('PurchaseOrderCreated', id, eventId, new Date(), createMetadata(id, eventId, 'PurchaseOrder', 1));
  }
}

export class PurchaseOrderLineAdded extends DomainEvent {
  constructor(id: string, public readonly lineId: string, public readonly productId: string, public readonly quantityDecimal: number, public readonly unitCostDecimal: number, eventId: string) {
    super('PurchaseOrderLineAdded', id, eventId, new Date(), createMetadata(id, eventId, 'PurchaseOrder', 1));
  }
}

export class PurchaseOrderApproved extends DomainEvent {
  constructor(id: string, eventId: string) {
    super('PurchaseOrderApproved', id, eventId, new Date(), createMetadata(id, eventId, 'PurchaseOrder', 1));
  }
}

export class PurchaseOrderReceiptRecorded extends DomainEvent {
  constructor(id: string, public readonly items: Array<{ productId: string; quantityDecimal: number }>, eventId: string) {
    super('PurchaseOrderReceiptRecorded', id, eventId, new Date(), createMetadata(id, eventId, 'PurchaseOrder', 1));
  }
}

export class PurchaseOrderCancelled extends DomainEvent {
  constructor(id: string, eventId: string) {
    super('PurchaseOrderCancelled', id, eventId, new Date(), createMetadata(id, eventId, 'PurchaseOrder', 1));
  }
}

// Goods Receipt Note Events
export class GoodsReceiptNoteCreated extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly supplierId: string, public readonly documentNumber: string, eventId: string) {
    super('GoodsReceiptNoteCreated', id, eventId, new Date(), createMetadata(id, eventId, 'GoodsReceiptNote', 1));
  }
}

export class GoodsReceiptNoteLineAdded extends DomainEvent {
  constructor(id: string, public readonly lineId: string, public readonly productId: string, public readonly quantityDecimal: number, public readonly unitCostDecimal: number, eventId: string) {
    super('GoodsReceiptNoteLineAdded', id, eventId, new Date(), createMetadata(id, eventId, 'GoodsReceiptNote', 1));
  }
}

export class GoodsReceiptNoteReceived extends DomainEvent {
  constructor(id: string, eventId: string) {
    super('GoodsReceiptNoteReceived', id, eventId, new Date(), createMetadata(id, eventId, 'GoodsReceiptNote', 1));
  }
}

export class GoodsReceiptNoteInspected extends DomainEvent {
  constructor(id: string, public readonly itemInspections: Array<{ productId: string; acceptedDecimal: number }>, eventId: string) {
    super('GoodsReceiptNoteInspected', id, eventId, new Date(), createMetadata(id, eventId, 'GoodsReceiptNote', 1));
  }
}

export class GoodsReceiptCompleted extends DomainEvent {
  constructor(
    id: string, 
    public readonly grnId: string,
    public readonly supplierId: string, 
    public readonly totalValueDecimal: number,
    public readonly purchaseOrderId: string | null,
    public readonly businessId: string,
    public readonly tenantId: string,
    public readonly documentNumber: string,
    public readonly items: Array<{
      productId: string;
      quantity: number;
      unitCost: number;
      locationId: string;
    }>,
    eventId: string
  ) {
    super('GoodsReceiptCompleted', id, eventId, new Date(), createMetadata(id, eventId, 'GoodsReceiptNote', 1));
  }
}
