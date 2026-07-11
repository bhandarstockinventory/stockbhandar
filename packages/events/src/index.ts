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

// ─── Event Names (constants) ──────────────────────────────────────────
export const EVENTS = {
  SALE_COMPLETED: 'SaleCompleted',
} as const;

// ─── Handler Factories ───────────────────────────────────────────────
export { createInventoryOnSaleCompleted } from './handlers/InventoryOnSaleCompleted';
export type { IInventoryRepoForHandler } from './handlers/InventoryOnSaleCompleted';

export { createCRMOnSaleCompleted } from './handlers/CRMOnSaleCompleted';
export type { ICustomerRepoForHandler } from './handlers/CRMOnSaleCompleted';
