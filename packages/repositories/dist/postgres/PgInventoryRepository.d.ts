import type { IInventoryRepository } from "../types";
import { StockMovement } from "@app/inventory";
export declare class PgInventoryRepository implements IInventoryRepository {
    recordMovement(movement: StockMovement, transaction?: any): Promise<void>;
    getStockLevel(productId: string, locationId: string): Promise<any>;
}
//# sourceMappingURL=PgInventoryRepository.d.ts.map