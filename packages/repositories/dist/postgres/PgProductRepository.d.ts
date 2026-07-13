import { CatalogProduct } from "@app/catalog";
export declare class PgProductRepository {
    save(product: any): Promise<any>;
    upsertSnapshot(state: any): Promise<void>;
    findById(id: string, businessId: any): Promise<any | null>;
    findByBarcode(barcode: string, businessId: any): Promise<CatalogProduct | null>;
    findBySku(sku: string, businessId: any): Promise<CatalogProduct | null>;
}
//# sourceMappingURL=PgProductRepository.d.ts.map