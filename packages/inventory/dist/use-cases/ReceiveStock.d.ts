import type { IInventoryRepository, IProductRepository } from "@app/repositories";
import type { IEventBus } from "@app/events";
interface ReceiveStockInput {
    businessId: number;
    productId: number;
    locationId: number;
    quantity: number;
    referenceType?: 'invoice' | 'receipt';
    referenceId?: string;
    reason?: string;
    userId: number;
}
export declare class ReceiveStock {
    private readonly inventoryRepo;
    private readonly productRepo;
    private readonly eventBus;
    constructor(inventoryRepo: IInventoryRepository, productRepo: IProductRepository, eventBus: IEventBus);
    execute(input: ReceiveStockInput): Promise<{
        success: boolean;
        businessTransactionId: string;
    }>;
}
export {};
//# sourceMappingURL=ReceiveStock.d.ts.map