/**
 * @app/events — Event Bus Package
 *
 * Exports the event bus, event types, and handler factories.
 *
 * Adheres to: ADR-007 (Async Event Processing)
 */

// ─── Event Bus ────────────────────────────────────────────────────────
export { InMemoryEventBus } from './EventBus';
export type { IEventBus, EventHandler } from './EventBus';

// ─── Event Types ──────────────────────────────────────────────────────
export type { SaleCompletedEvent } from './events/SaleCompletedEvent';
export type { UnitCreatedEvent, UnitUpdatedEvent, UnitArchivedEvent } from './events/master-data/UnitEvents';
export type { CategoryCreatedEvent, CategoryUpdatedEvent, CategoryArchivedEvent } from './events/master-data/CategoryEvents';
export type { BrandCreatedEvent, BrandUpdatedEvent, BrandArchivedEvent } from './events/master-data/BrandEvents';
export type { TaxRateCreatedEvent, TaxRateUpdatedEvent, TaxRateArchivedEvent } from './events/master-data/TaxRateEvents';
export type { PriceListCreatedEvent, PriceListUpdatedEvent, PriceListArchivedEvent } from './events/master-data/PriceListEvents';

export type { ProductCreatedEvent, ProductUpdatedEvent, ProductArchivedEvent } from './events/inventory/ProductEvents';
export type { StockReceivedEvent, StockAdjustedEvent } from './events/inventory/StockEvents';

// ─── Event Names (constants) ──────────────────────────────────────────
export const EVENTS = {
  SALE_COMPLETED: 'SaleCompleted',
  UNIT_CREATED: 'UnitCreated',
  UNIT_UPDATED: 'UnitUpdated',
  UNIT_ARCHIVED: 'UnitArchived',
  CATEGORY_CREATED: 'CategoryCreated',
  CATEGORY_UPDATED: 'CategoryUpdated',
  CATEGORY_ARCHIVED: 'CategoryArchived',
  BRAND_CREATED: 'BrandCreated',
  BRAND_UPDATED: 'BrandUpdated',
  BRAND_ARCHIVED: 'BrandArchived',
  TAXRATE_CREATED: 'TaxRateCreated',
  TAXRATE_UPDATED: 'TaxRateUpdated',
  TAXRATE_ARCHIVED: 'TaxRateArchived',
  PRICELIST_CREATED: 'PriceListCreated',
  PRICELIST_UPDATED: 'PriceListUpdated',
  PRICELIST_ARCHIVED: 'PriceListArchived',
  PRODUCT_CREATED: 'ProductCreated',
  PRODUCT_UPDATED: 'ProductUpdated',
  PRODUCT_ARCHIVED: 'ProductArchived',
  STOCK_RECEIVED: 'StockReceived',
  STOCK_ADJUSTED: 'StockAdjusted',
} as const;

// ─── Handler Factories ───────────────────────────────────────────────
export { createInventoryOnSaleCompleted } from './handlers/InventoryOnSaleCompleted';
export type { IInventoryRepoForHandler } from './handlers/InventoryOnSaleCompleted';

export { createCRMOnSaleCompleted } from './handlers/CRMOnSaleCompleted';
export type { ICustomerRepoForHandler } from './handlers/CRMOnSaleCompleted';

export { createAuditOnSaleCompleted } from './handlers/AuditOnSaleCompleted';
export type { ITeamRepoForAudit } from './handlers/AuditOnSaleCompleted';
