export interface CategoryCreatedEvent {
    categoryId: number;
    businessId: number;
    userId: number;
}
export interface CategoryUpdatedEvent {
    categoryId: number;
    businessId: number;
    userId: number;
    changes: any;
}
export interface CategoryArchivedEvent {
    categoryId: number;
    businessId: number;
    userId: number;
}
//# sourceMappingURL=CategoryEvents.d.ts.map