export interface StockReceivedEvent {
    productId: number;
    locationId: number;
    quantityReceived: number;
    businessId: number;
    userId: number;
    businessTransactionId: string;
}
export interface StockAdjustedEvent {
    productId: number;
    locationId: number;
    quantityAdjusted: number;
    businessId: number;
    userId: number;
    businessTransactionId: string;
}
//# sourceMappingURL=StockEvents.d.ts.map