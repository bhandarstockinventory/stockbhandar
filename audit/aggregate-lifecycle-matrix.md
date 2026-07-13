# Aggregate Lifecycle Matrix

Status of each domain aggregate's core lifecycle operations.

| Aggregate | Create | Update | Delete | Validation | Invariants | Events | Repo Save | Status |
|---|---|---|---|---|---|---|---|---|
| **CatalogProduct** | âœ… | âœ… | âŒ | âœ… | âœ… | âœ… | âŒ (Backend throws) | **Broken** |
| **Sale** | âœ… | âœ… | âŒ | âœ… | âœ… | âœ… | âŒ (Backend throws) | **Broken** |
| **StockMovement** | âœ… | âŒ | âŒ | âœ… | âœ… | âœ… | âŒ (Pg lacks save) | **Broken** |
| **StockItem** | âœ… | âœ… | âŒ | âœ… | âœ… | âœ… | âŒ (Pg lacks save) | **Broken** |
| **Customer** | âœ… | âœ… | âŒ | âœ… | âœ… | âœ… | âœ… (Dexie only) | **Partial** |
| **TaxProfile** | âœ… | âœ… | âŒ | âœ… | âœ… | âœ… | âŒ | **Broken** |
| **PriceList** | âœ… | âœ… | âŒ | âœ… | âœ… | âœ… | âŒ | **Broken** |
| **Supplier** | âœ… | âœ… | âŒ | âœ… | âœ… | âŒ (Direct) | âœ… (Snapshot) | **Broken** |
| **PurchaseOrder** | âœ… | âœ… | âŒ | âœ… | âœ… | âŒ (Direct) | âœ… (Snapshot) | **Broken** |
| **GoodsReceipt** | âœ… | âœ… | âŒ | âœ… | âœ… | âŒ (Direct) | âœ… (Snapshot) | **Broken** |
