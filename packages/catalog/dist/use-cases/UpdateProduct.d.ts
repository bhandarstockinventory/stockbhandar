import { ProductBarcode } from '../domain/ProductBarcode';
import type { IProductRepository } from '@app/repositories';
import { IEventBus } from '@app/events';
interface UpdateProductInput {
    productId: string;
    businessId: number;
    details: {
        name?: string;
        sku?: string;
    };
    barcodes?: Array<{
        barcode: string;
        type: string;
        isPrimary: boolean;
        remove?: boolean;
    }>;
    prices?: Array<{
        priceListId: number;
        price: number;
        currency?: string;
        minimumQuantity?: number;
    }>;
    userId: number;
}
export declare class UpdateProduct {
    private readonly productRepo;
    private readonly eventBus;
    constructor(productRepo: IProductRepository, eventBus: IEventBus);
    execute(input: UpdateProductInput): Promise<{
        id: string;
        businessId: number;
        name: string;
        sku: string;
        isActive: boolean;
        barcodes: ProductBarcode[];
    }>;
}
export {};
