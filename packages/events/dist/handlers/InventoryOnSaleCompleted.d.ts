/**
 * InventoryOnSaleCompleted Handler
 *
 * Reacts to SaleCompletedEvent by:
 *   1. Deducting stock from each sold product
 *   2. Creating inventory log entries
 *
 * This logic was previously embedded in PgSaleRepository.createSale() lines 70-78.
 * Now it's a separate, decoupled handler that the Inventory domain owns.
 */
import { SaleCompletedEvent } from '../events/SaleCompletedEvent';
export interface IInventoryRepoForHandler {
    adjustStockDirect(businessId: number, productId: number, change: number, reason: string): Promise<void>;
}
export declare function createInventoryOnSaleCompleted(inventoryRepo: IInventoryRepoForHandler): (event: SaleCompletedEvent) => Promise<void>;
//# sourceMappingURL=InventoryOnSaleCompleted.d.ts.map