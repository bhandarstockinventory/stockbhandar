# Runtime Query Traces

Traces of query flows and projection lookups in the application.

---

### Trace 1: Load Products (Frontend Inventory List View)
```
Inventory Route (/inventory/products)
  â†“
useProducts() React Hook
  â†“
productRepo.getAll() (via import from '../../lib/sync')
  â†“
DexieStorageAdapter.getAllEntities('products')
  â†“
db.products.toArray() -> âœ… Returns all locally saved products
```
- **Status**: **PASS (Local only)**
- **Confidence**: 100%
- **Drift Note**: Bypasses the Query Bus and standard projections, returning raw JSON rows directly.

---

### Trace 2: Inventory Service Hydration (Backend Stock Check)
```
InventoryService.adjustStock()
  â†“
productRepo.findById(id, businessId)
  â†“
PgProductRepository.findById() -> Queries PostgreSQL/PGlite products table
  â†“
InventoryService.hydrateProduct(rawRow) -> âŒ FAILS to read Price/Stock/GST
  â†“
[Returns product with undefined Price, Stock, GST]
```
- **Status**: **FAIL**
- **Confidence**: 100%
- **Root Cause**: The `products` table lacks the `price`, `stock`, and `gst_percent` columns. These have been normalized into separate tables which `InventoryService` does not join.
