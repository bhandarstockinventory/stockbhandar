# 06. Repository Extraction Plan

Repositories abstract the database implementation (SQLite vs Postgres) from the business logic. This step is critical before migrating from Express to Fastify.

## 1. Repositories to Create in `@app/repositories`

1. **`ProductRepository`** (Reads/Writes `products`)
2. **`SaleRepository`** (Reads/Writes `sales`, `sale_items`)
3. **`InventoryRepository`** (Reads/Writes `locations`, `stock_moves`, `inventory_logs`)
4. **`CustomerRepository`** (Reads/Writes `customers`, `customer_ledgers`)
5. **`SessionRepository`** (Reads/Writes `pos_sessions`, `cash_in_out`)
6. **`SyncQueueRepository`** (Reads/Writes `sync_queue` - Mobile only)

## 2. Extraction Strategy

### A. Define the Interface (Contract)
Create strict TypeScript interfaces.
```typescript
export interface SaleRepository {
  save(sale: Sale, items: SaleItem[], tenantId: string): Promise<void>;
  findById(id: string, tenantId: string): Promise<Sale | null>;
}
```

### B. Implement PostgreSQL Adapters (Backend)
Wrap the existing raw SQL from `backend/models/*.js` into classes that implement the interfaces using `pg`.
```typescript
export class PostgresSaleRepository implements SaleRepository {
  // Use existing raw SQL internally for now to minimize risk.
}
```

### C. Implement SQLite Adapters (Frontend)
Wrap `mobile/src/db/*Queries.js` into classes.
```typescript
export class SQLiteSaleRepository implements SaleRepository {
  // Use expo-sqlite internally.
}
```

## 3. Migration Order & Rollback

1. **Sprint A:** Write all Interfaces in `@app/repositories`. (No production impact).
2. **Sprint B:** Write all Postgres Adapters. Replace calls in backend `controllers/` to use `new PostgresSaleRepository()`. 
   - **Rollback:** Revert the controller imports back to `require('../models/sale.model.js')`.
3. **Sprint C:** Write all SQLite Adapters. Replace calls in mobile hooks to use `new SQLiteSaleRepository()`.
   - **Rollback:** Revert the hook imports back to `require('../db/saleQueries.js')`.
4. **Sprint D (Future):** Swap the internal Postgres implementation from raw SQL to Drizzle ORM. (Interface remains identical, zero changes to controllers).
