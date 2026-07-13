/**
 * @app/events — Event Bus Package
 *
 * Exports the event bus, event types, and handler factories.
 *
 * Adheres to: ADR-007 (Async Event Processing)
 */
export { InMemoryEventBus } from './EventBus';
export type { IEventBus, EventHandler } from './EventBus';
export type { SaleCompletedEvent } from './events/SaleCompletedEvent';
export type { UnitCreatedEvent, UnitUpdatedEvent, UnitArchivedEvent } from './events/master-data/UnitEvents';
export type { CategoryCreatedEvent, CategoryUpdatedEvent, CategoryArchivedEvent } from './events/master-data/CategoryEvents';
export type { BrandCreatedEvent, BrandUpdatedEvent, BrandArchivedEvent } from './events/master-data/BrandEvents';
export type { TaxRateCreatedEvent, TaxRateUpdatedEvent, TaxRateArchivedEvent } from './events/master-data/TaxRateEvents';
export type { PriceListCreatedEvent, PriceListUpdatedEvent, PriceListArchivedEvent } from './events/master-data/PriceListEvents';
export type { ProductCreatedEvent, ProductUpdatedEvent, ProductArchivedEvent } from './events/inventory/ProductEvents';
export type { StockReceivedEvent, StockAdjustedEvent } from './events/inventory/StockEvents';
export declare const EVENTS: {
    readonly SALE_COMPLETED: "SaleCompleted";
    readonly UNIT_CREATED: "UnitCreated";
    readonly UNIT_UPDATED: "UnitUpdated";
    readonly UNIT_ARCHIVED: "UnitArchived";
    readonly CATEGORY_CREATED: "CategoryCreated";
    readonly CATEGORY_UPDATED: "CategoryUpdated";
    readonly CATEGORY_ARCHIVED: "CategoryArchived";
    readonly BRAND_CREATED: "BrandCreated";
    readonly BRAND_UPDATED: "BrandUpdated";
    readonly BRAND_ARCHIVED: "BrandArchived";
    readonly TAXRATE_CREATED: "TaxRateCreated";
    readonly TAXRATE_UPDATED: "TaxRateUpdated";
    readonly TAXRATE_ARCHIVED: "TaxRateArchived";
    readonly PRICELIST_CREATED: "PriceListCreated";
    readonly PRICELIST_UPDATED: "PriceListUpdated";
    readonly PRICELIST_ARCHIVED: "PriceListArchived";
    readonly PRODUCT_CREATED: "ProductCreated";
    readonly PRODUCT_UPDATED: "ProductUpdated";
    readonly PRODUCT_ARCHIVED: "ProductArchived";
    readonly STOCK_RECEIVED: "StockReceived";
    readonly STOCK_ADJUSTED: "StockAdjusted";
};
export { createInventoryOnSaleCompleted } from './handlers/InventoryOnSaleCompleted';
export type { IInventoryRepoForHandler } from './handlers/InventoryOnSaleCompleted';
export { createCRMOnSaleCompleted } from './handlers/CRMOnSaleCompleted';
export type { ICustomerRepoForHandler } from './handlers/CRMOnSaleCompleted';
export { createAuditOnSaleCompleted } from './handlers/AuditOnSaleCompleted';
export type { ITeamRepoForAudit } from './handlers/AuditOnSaleCompleted';
//# sourceMappingURL=index.d.ts.map