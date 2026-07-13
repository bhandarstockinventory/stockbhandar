import { IRepository } from '@app/platform';
import { CatalogProduct } from '../domain/CatalogProduct';
export interface ICatalogRepository extends IRepository<CatalogProduct> {
    findByBarcode(barcode: string, tenantId: string): Promise<CatalogProduct | null>;
    findBySku(sku: string, tenantId: string): Promise<CatalogProduct | null>;
}
