import { ICatalogRepository } from '../repositories/ICatalogRepository';
import { ProductBarcode } from '../domain/ProductBarcode';
import { DuplicateBarcodeException } from '../exceptions/Exceptions';

export class BarcodeRegistry {
  constructor(private readonly catalogRepo: ICatalogRepository) {}

  public async registerBarcode(
    tenantId: string,
    productId: string,
    variantId: string | null,
    barcodeValue: string,
    type: 'EAN13' | 'UPC' | 'CODE128' | 'CUSTOM',
    isPrimary: boolean
  ): Promise<ProductBarcode> {
    const existing = await this.catalogRepo.findByBarcode(barcodeValue, tenantId);
    if (existing && existing.id !== productId) {
      throw new DuplicateBarcodeException(barcodeValue);
    }

    return new ProductBarcode(barcodeValue, type, isPrimary);
  }
}
