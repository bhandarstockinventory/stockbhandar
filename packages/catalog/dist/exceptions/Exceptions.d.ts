import { DomainError } from '@app/shared';
export declare class InvalidSkuException extends DomainError {
    constructor(sku: string);
}
export declare class DuplicateBarcodeException extends DomainError {
    constructor(barcode: string);
}
export declare class PriceAlreadyExistsException extends DomainError {
    constructor(priceListId: string, minQty: number);
}
