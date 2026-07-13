# Retail OS V2 Legacy Implementation Report

This report audits the monorepo packages, services, and key implementation files, classifying each to guide the Phase 2 platform recovery process.

---

## 1. Monorepo Package Audit

| Package Path | Category | Classification | Technical Justification |
| :--- | :--- | :---: | :--- |
| `packages/platform` | Core | **KEEP** | Standard core interfaces (`AggregateRoot`, `IUnitOfWork`, `IOutbox`). |
| `packages/database` | Database | **REFACTOR** | Modify Postgres schema to replace integer PKs/FKs with UUIDs. |
| `packages/local-db` | Database | **REFACTOR** | Add `eventStore` and `outbox` table registrations to `RetailOSDatabase`. |
| `packages/repositories`| Data Access | **REFACTOR** | Re-enable `.save()` aggregate persistence method. Remove `upsertSnapshot` bypasses. |
| `packages/events` | Messaging | **REFACTOR** | Replace in-memory pub-sub with Redis-backed BullMQ persistent handler queues. |
| `packages/sync` | Sync Engine | **REFACTOR** | Connect the mocked `ReplicationEngine` to HTTP sync push/pull routes. |
| `packages/sales` | Domain | **KEEP** | Core Use Cases and Aggregate models conform to clean structures. |
| `packages/inventory` | Domain | **REFACTOR** | Modify models and schema validation to use UUID values instead of integer keys. |
| `packages/crm` | Domain | **NOT IMPLEMENTED**| Customer credit, aging calculations, and ledger posting use cases are missing. |
| `packages/procurement`| Domain | **NOT IMPLEMENTED**| Purchase order approvals and GRN verification use cases are missing. |
| `packages/finance` | Domain | **NOT IMPLEMENTED**| General Ledger postings and expense allocations are missing. |
| `packages/accounting` | Domain | **NOT IMPLEMENTED**| GST calculations and Tally XML generators are missing. |
| `packages/hardware` | Hardware | **NOT IMPLEMENTED**| Direct ESC/POS formatters and printing templates are missing. |

---

## 2. Key File & Services Audit

| File Path | Component | Classification | Technical Justification |
| :--- | :--- | :---: | :--- |
| [`PgProductRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/repositories/src/postgres/PgProductRepository.ts) | Repository | **REFACTOR** | Deprecate `upsertSnapshot()` and restore standard `.save()` transaction logic. |
| [`PgInventoryRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/repositories/src/postgres/PgInventoryRepository.ts) | Repository | **REFACTOR** | Remove `parseInt` string-to-integer casts on product and location UUIDs. |
| [`ReplicationEngine.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sync/src/ReplicationEngine.ts) | Sync Engine | **REFACTOR** | Re-enable commented out fetch calls; remove mock payloads. |
| [`CommandBus.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/platform/src/messaging/CommandBus.ts) | Messaging | **REFACTOR** | Replace transient in-memory Javascript `Set` with Redis for stateless idempotency tracking. |
| [`sync.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/services/api/src/routes/v2/sync.ts) | API Router | **REFACTOR** | Implement missing `GET /pull` endpoint; replace mocked `/status` handler. |
| [`products.tsx`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/routes/inventory/products.tsx) | UI View | **REFACTOR** | Remove direct use of `useCreateProduct` custom hooks. Refactor to dispatch commands via client bus. |
| [`useProducts.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/hooks/api/useProducts.ts) | Hook | **REFACTOR** | Refactor queryFn and mutationFn to route requests through client buses. |
| [`DexieProductRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/db/repositories/DexieProductRepository.ts) | Repository | **DELETE** | Legacy file. Remove to prevent duplicate client-side repositories. |
| [`ProductRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sync/src/repositories/ProductRepository.ts) | Repository | **DELETE** | Duplicate repository located in sync package. Delete to enforce repository single-responsibility. |
