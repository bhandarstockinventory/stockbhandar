# Phase 5 â€” Query Verification Report

## Query Verification

### 1. Direct Snapshot Queries
- **Verification**: The backend queries PostgreSQL tables (`products`, `sales`, etc.) directly, bypassing the Query Bus and projections.
- **Drift**: Bypasses CQRS.

### 2. Inventory Service Schema Mismatch
- **Verification**: `InventoryService.hydrateProduct()` expects fields like `price`, `cost_price`, `gst_percent`, and `stock` on the product table. However, the schema has normalized these into `product_prices`, `stock_levels`, and `product_barcodes`.
- **Impact**: Reading products via the `InventoryService` returns undefined or crashes at runtime.

### 3. Missing Pagination and Filtering
- **Verification**: Many repository queries do not implement pagination, filtering, or sorting, which will cause performance failures as product and sales volumes grow.
