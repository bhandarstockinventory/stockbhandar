import { DomainEvent } from '@app/shared';
export declare class CatalogProductCreated extends DomainEvent {
    readonly sku: string;
    readonly name: string;
    constructor(id: string, sku: string, name: string);
}
export declare class CatalogProductUpdated extends DomainEvent {
    readonly name: string;
    readonly sku: string;
    constructor(id: string, name: string, sku: string);
}
export declare class BarcodeAddedToProduct extends DomainEvent {
    readonly barcode: string;
    constructor(id: string, barcode: string);
}
export declare class VariantAddedToProduct extends DomainEvent {
    readonly variantId: string;
    readonly sku: string;
    constructor(id: string, variantId: string, sku: string);
}
