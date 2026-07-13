import type { IInventoryRepository, IProductRepository } from "@app/repositories";
import type { IEventBus } from "@app/events";
interface AdjustStockInput {
    businessId: number | string;
    productId: string;
    locationId: string;
    quantityAdjusted: number;
    reason: string;
    userId: number | string;
}
export declare class AdjustStock {
    private readonly inventoryRepo;
    private readonly productRepo;
    private readonly eventBus;
    constructor(inventoryRepo: IInventoryRepository, productRepo: IProductRepository, eventBus: IEventBus);
    execute(input: AdjustStockInput): Promise<{
        success: boolean;
        businessTransactionId: string;
    }>;
}
export {};
//# sourceMappingURL=AdjustStock.d.ts.map