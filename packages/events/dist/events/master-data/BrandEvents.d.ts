export interface BrandCreatedEvent {
    brandId: number;
    businessId: number;
    userId: number;
}
export interface BrandUpdatedEvent {
    brandId: number;
    businessId: number;
    userId: number;
    changes: any;
}
export interface BrandArchivedEvent {
    brandId: number;
    businessId: number;
    userId: number;
}
//# sourceMappingURL=BrandEvents.d.ts.map