export * from './domain/ProductBarcode';
export * from './domain/ProductVariant';
export * from './domain/Category';
export * from './domain/Brand';
export * from './domain/Unit';
export * from './domain/TaxCategory';
export * from './domain/PriceList';
export * from './domain/PriceEntry';
export * from './domain/CatalogProduct';

export * from './events/CatalogEvents';

export * from './exceptions/Exceptions';

export * from './repositories/ICatalogRepository';
export * from './repositories/IPriceEntryRepository';
export * from './repositories/InMemoryCatalogRepository';
export * from './repositories/InMemoryPriceEntryRepository';

export * from './services/BarcodeRegistry';
export * from './services/IPriceProvider';
export * from './services/PricingEngine';

export * from './use-cases/CreateProductHandler';
export * from './use-cases/AddVariantHandler';

// Legacy exports for compatibility
export { CreateProduct } from './use-cases/CreateProduct';
export { UpdateProduct } from './use-cases/UpdateProduct';
