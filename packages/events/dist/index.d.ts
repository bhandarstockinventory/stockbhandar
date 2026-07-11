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
export declare const EVENTS: {
    readonly SALE_COMPLETED: "SaleCompleted";
};
export { createInventoryOnSaleCompleted } from './handlers/InventoryOnSaleCompleted';
export type { IInventoryRepoForHandler } from './handlers/InventoryOnSaleCompleted';
export { createCRMOnSaleCompleted } from './handlers/CRMOnSaleCompleted';
export type { ICustomerRepoForHandler } from './handlers/CRMOnSaleCompleted';
//# sourceMappingURL=index.d.ts.map