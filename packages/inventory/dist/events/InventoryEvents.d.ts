import { DomainEvent } from '@app/shared';
export declare class StockAdjusted extends DomainEvent {
    readonly changeDecimal: number;
    readonly decision: string;
    constructor(id: string, changeDecimal: number, decision: string);
}
export declare class StockItemCreated extends DomainEvent {
    readonly tenantId: string;
    readonly productId: string;
    constructor(id: string, tenantId: string, productId: string);
}
export declare class NegativeStockWarningRaised extends DomainEvent {
    readonly changeDecimal: number;
    constructor(id: string, changeDecimal: number);
}
export declare class ReservationCreated extends DomainEvent {
    readonly stockItemId: string;
    readonly quantityDecimal: number;
    constructor(id: string, stockItemId: string, quantityDecimal: number);
}
export declare class ReservationReleased extends DomainEvent {
    constructor(id: string);
}
export declare class ReservationCancelled extends DomainEvent {
    constructor(id: string);
}
export declare class ReservationFulfilled extends DomainEvent {
    constructor(id: string);
}
export declare class ReservationExpired extends DomainEvent {
    constructor(id: string);
}
export declare class LedgerEntryCreated extends DomainEvent {
    readonly productId: string;
    readonly quantityDecimal: number;
    constructor(id: string, productId: string, quantityDecimal: number);
}
export declare class StockBelowThreshold extends DomainEvent {
    readonly availableDecimal: number;
    readonly thresholdDecimal: number;
    constructor(id: string, availableDecimal: number, thresholdDecimal: number);
}
//# sourceMappingURL=InventoryEvents.d.ts.map