export interface TaxRateCreatedEvent {
    taxrateId: number;
    businessId: number;
    userId: number;
}
export interface TaxRateUpdatedEvent {
    taxrateId: number;
    businessId: number;
    userId: number;
    changes: any;
}
export interface TaxRateArchivedEvent {
    taxrateId: number;
    businessId: number;
    userId: number;
}
//# sourceMappingURL=TaxRateEvents.d.ts.map