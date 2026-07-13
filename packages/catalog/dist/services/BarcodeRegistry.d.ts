import { ICatalogRepository } from '../repositories/ICatalogRepository';
import { ProductBarcode } from '../domain/ProductBarcode';
export declare class BarcodeRegistry {
    private readonly catalogRepo;
    constructor(catalogRepo: ICatalogRepository);
    registerBarcode(tenantId: string, productId: string, variantId: string | null, barcodeValue: string, type: 'EAN13' | 'UPC' | 'CODE128' | 'CUSTOM', isPrimary: boolean): Promise<ProductBarcode>;
}
