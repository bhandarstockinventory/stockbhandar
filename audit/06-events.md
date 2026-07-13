# Phase 6 â€” Event Audit Report

## Event Matrix

| Event Name | Emitter | Subscribers | Projections Updated | Sync Status |
|---|---|---|---|---|
| **ProductCreated** | `CreateProduct` usecase | None | None | **Bypassed** (Mismatched name) |
| **CatalogProductCreated** | `CatalogProduct` aggregate | `POSCatalogProjection` | `POSCatalogProjection` | **Ignored** by backend sync |
| **StockReceived** | `ReceiveStock` usecase | `POSCatalogProjection` | `POSCatalogProjection` | **Ignored** by backend sync |
| **StockAdjusted** | `AdjustStock` usecase | `POSCatalogProjection` | `POSCatalogProjection` | **Ignored** by backend sync |
| **SaleCompleted** | `Sale` aggregate / UI | `posCatalogProjection`, `salesSummary`, `receiptHandler` | `POSCatalog`, `SalesSummary` | **Bypassed** by UI |
| **CustomerCreated** | `CustomerAggregate` | `directoryProjection` | `directoryProjection` | Synced via Outbox |
