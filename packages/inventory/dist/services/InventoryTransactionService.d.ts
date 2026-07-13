import type { IInventoryRepository } from '@app/repositories';
import { StockMovementState } from '../domain/StockMovement';
export declare class InventoryTransactionService {
    private readonly inventoryRepository;
    constructor(inventoryRepository: IInventoryRepository);
    /**
     * Generic entry point to record any inventory movement.
     * Handles saving the stock movement log and updating current stock levels within the same transaction.
     */
    recordMovement(businessId: number, movements: StockMovementState[], tx: any): Promise<void>;
}
//# sourceMappingURL=InventoryTransactionService.d.ts.map