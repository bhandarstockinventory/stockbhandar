export interface PriceListCreatedEvent {
    pricelistId: number;
    businessId: number;
    userId: number;
}
export interface PriceListUpdatedEvent {
    pricelistId: number;
    businessId: number;
    userId: number;
    changes: any;
}
export interface PriceListArchivedEvent {
    pricelistId: number;
    businessId: number;
    userId: number;
}
//# sourceMappingURL=PriceListEvents.d.ts.map