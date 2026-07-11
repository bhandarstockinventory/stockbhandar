/**
 * SaleCompletedEvent
 *
 * Published after a sale is persisted.
 * Consumed by:
 *   - InventoryOnSaleCompleted (deducts stock, creates inventory log)
 *   - CRMOnSaleCompleted (updates customer total_due for credit sales)
 */
export interface SaleCompletedEvent {
    saleId: number;
    businessId: number;
    userId: number;
    items: Array<{
        productId: number;
        quantity: number;
    }>;
    customerId: number | null;
    total: number;
    isCredit: boolean;
}
//# sourceMappingURL=SaleCompletedEvent.d.ts.map