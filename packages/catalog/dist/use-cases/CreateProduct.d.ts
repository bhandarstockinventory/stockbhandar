import { ProductBarcode } from '../domain/ProductBarcode';
import type { IProductRepository } from '@app/repositories';
import { IEventBus } from '@app/events';
export interface CreateProductInput {
    id?: string;
    businessId: number;
    name: string;
    sku?: string;
    description?: string;
    categoryId?: number;
    brandId?: number;
    unitId?: number;
    taxRateId?: number;
    barcodes?: Array<{
        barcode: string;
        type: string;
        isPrimary: boolean;
    }>;
    prices?: Array<{
        priceListId: number;
        price: number;
        currency?: string;
        minimumQuantity?: number;
    }>;
    userId: number;
}
export declare class CreateProduct {
    private readonly productRepo;
    private readonly eventBus;
    constructor(productRepo: IProductRepository, eventBus: IEventBus);
    execute(input: CreateProductInput): Promise<{
        id: string;
        businessId: number;
        name: string;
        sku: string;
        isActive: boolean;
        barcodes: ProductBarcode[];
    }>;
}
