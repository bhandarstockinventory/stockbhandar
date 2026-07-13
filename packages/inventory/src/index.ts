export * from './domain/StockDimensions';
export * from './domain/NegativeStockPolicy';
export * from './domain/StockItem';
export * from './domain/Reservation';
export * from './domain/InventoryLedgerEntry';
export * from './domain/DocumentOrigin';
export * from './domain/StockMovementLine';
export * from './domain/StockMovementDocument';

export * from './events/InventoryEvents';

export * from './services/IInventoryAvailabilityService';
export * from './services/InventoryAvailabilityService';
export * from './services/ICostingPolicy';
export * from './services/WeightedAverageCostingPolicy';
export * from './services/ICostBasisProvider';
export * from './services/IPostingRule';
export * from './services/IPostingPolicy';
export * from './services/IInventoryNumberGenerator';
export * from './services/InventoryPostingValidator';

export * from './repositories/IStockItemRepository';
export * from './repositories/IInventoryLedgerRepository';
export * from './repositories/IReservationRepository';
export * from './repositories/InMemoryStockItemRepository';
export * from './repositories/InMemoryInventoryLedgerRepository';
export * from './repositories/InMemoryReservationRepository';

export * from './use-cases/PostInventoryMovementHandler';
export * from './use-cases/GoodsReceiptCompletedHandler';
export * from './commands/PostInventoryMovementCommand';

// Legacy exports for compatibility
export { StockMovement } from './domain/StockMovement';
export type { StockMovementState, MovementType } from './domain/StockMovement';
export { ProductPolicies } from './domain/ProductPolicies';
export { InventoryPolicies } from './domain/InventoryPolicies';
export { ReceiveStock } from './use-cases/ReceiveStock';
export { AdjustStock } from './use-cases/AdjustStock';
export * from './services/InventoryTransactionService';
export * from './services/InventoryService';
export { CatalogProduct as ProductAggregate } from '@app/catalog';
export type { CatalogProductState as ProductState, ProductBarcode } from '@app/catalog';
export { CreateProduct } from '@app/catalog';
export { UpdateProduct } from '@app/catalog';
export * from './read-models/ProductInventoryProjection';