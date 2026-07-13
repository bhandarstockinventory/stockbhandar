import { DomainError } from '@app/shared';

export class InvalidSkuException extends DomainError {
  constructor(sku: string) {
    super(`The SKU '${sku}' is invalid or empty.`, 'INVALID_SKU');
  }
}

export class DuplicateBarcodeException extends DomainError {
  constructor(barcode: string) {
    super(`Barcode '${barcode}' is already associated with another product or variant in this tenant.`, 'DUPLICATE_BARCODE');
  }
}

export class PriceAlreadyExistsException extends DomainError {
  constructor(priceListId: string, minQty: number) {
    super(`A price override for list '${priceListId}' and minimum quantity ${minQty} already exists.`, 'PRICE_ALREADY_EXISTS');
  }
}
