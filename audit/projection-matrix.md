# Projection Matrix

Status of Read Model Projections.

| Projection Name | Package | Source Events | Rehydration Source | Replay Support | Current Status |
|---|---|---|---|---|---|
| **POSCatalogProjection** | `@app/sales` | `CatalogProductCreated`, `StockReceived`, `StockAdjusted` | Dexie `products` table | âŒ (No local event store) | **Broken** (Mismatched events) |
| **SalesSummaryProjection** | `@app/sales` | `SaleCompleted` | Dexie `sales` table | âŒ (No local event store) | **Broken** (Bypassed by UI) |
| **TopProductsProjection** | `@app/sales` | `SaleCompleted` | Dexie `sales` table | âŒ (No local event store) | **Broken** |
| **SyncStatusProjection** | `@app/sales` | Sync state changes | Memory | âŒ (Not applicable) | **PASS** |
| **ProductInventoryProjection** | `@app/inventory` | `StockReceived`, `StockAdjusted` | Dexie `inventory` table | âŒ (No local event store) | **Broken** |
