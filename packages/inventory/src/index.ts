/**
 * @app/inventory — Inventory Domain Package
 *
 * Exports domain entities, application services, and types.
 * This is the first domain-level package in the platform.
 *
 * Adheres to: ADR-009 (Layered Architecture), ADR-002 (Event-Driven Inventory)
 */

// ─── Domain Entities ──────────────────────────────────────────────────
export { Product } from './domain/Product';
export type { ProductData } from './domain/Product';

export { StockMove } from './domain/StockMove';
export type { Location, LocationType } from './domain/StockMove';

// ─── Application Services ─────────────────────────────────────────────
export { InventoryService } from './services/InventoryService';
export type {
  IProductRepoForInventory,
  IInventoryRepoForService,
} from './services/InventoryService';
