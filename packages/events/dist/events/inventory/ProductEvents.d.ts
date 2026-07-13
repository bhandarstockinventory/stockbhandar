export interface ProductCreatedEvent {
    productId: number;
    businessId: number;
    userId: number;
    businessTransactionId: string;
}
export interface ProductUpdatedEvent {
    productId: number;
    businessId: number;
    userId: number;
    businessTransactionId: string;
}
export interface ProductArchivedEvent {
    productId: number;
    businessId: number;
    userId: number;
    businessTransactionId: string;
}
//# sourceMappingURL=ProductEvents.d.ts.map