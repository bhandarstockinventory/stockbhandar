import { DomainEvent } from '@app/shared';

export class CatalogProductCreated extends DomainEvent {
  constructor(id: string, public readonly sku: string, public readonly name: string) {
    super('CatalogProductCreated', id, crypto.randomUUID());
  }
}

export class CatalogProductUpdated extends DomainEvent {
  constructor(id: string, public readonly name: string, public readonly sku: string) {
    super('CatalogProductUpdated', id, crypto.randomUUID());
  }
}

export class BarcodeAddedToProduct extends DomainEvent {
  constructor(id: string, public readonly barcode: string) {
    super('BarcodeAddedToProduct', id, crypto.randomUUID());
  }
}

export class VariantAddedToProduct extends DomainEvent {
  constructor(id: string, public readonly variantId: string, public readonly sku: string) {
    super('VariantAddedToProduct', id, crypto.randomUUID());
  }
}
