# Retail OS V2 Code Recovery Report

This document reports the technical findings of the architectural audit of all packages, configuration scripts, and source files in the Retail OS V2 monorepo. It establishes the baseline cleanup tasks to execute in Phase 2.0B before implementing the Shared Kernel.

---

## 1. Executive Summary
The audit has conducted a comprehensive review of the 22 packages, 3 client applications, 2 backend services, and project configurations. The current implementation displays significant architectural drift:
1. **Duplicate Entities and Repositories**: The `Product` entity is duplicated in `packages/inventory` (using integer keys and numeric price floats) and `packages/catalog`. Repositories are duplicated under `packages/sync/src/repositories/` and `apps/web/src/db/repositories/`.
2. **Layering and Pipeline Bypasses**: REST API routing endpoints in `services/api` directly import repository instances and run database queries, bypassing the Command/Query buses.
3. **Database Constraints Mismatches**: Repository files (e.g. `PgInventoryRepository.ts`) parse UUIDs into integers, causing database write failures.
4. **Mocked Infrastructure**: Synchronization is mocked in-memory with commented-out fetch loops in the client, and the backend lacks pull routes.

To resolve these issues, we will prune the packages from 22 to 10 core contexts, delete duplicate files, and rewrite routing handlers to use command buses.

---

## 2. Repository Statistics
* **Packages**: 22 shared packages, 3 application clients, 2 backend services.
* **Source Files**: 120 TypeScript/JavaScript files.
* **Configuration Files**: 12 build/runtime files.
* **Tests**: 1 sales specification file.

---

## 3. Package Inventory & Classification

| Package Name | Primary Role | Status | Recommendation |
| :--- | :--- | :---: | :--- |
| `packages/platform` | Shared platform contracts | **REFACTOR** | Move core domain primitives (Result, Money, Quantity) into new `packages/shared`. |
| `packages/database` | Drizzle ORM bindings | **KEEP** | Standardized. Contains modular Bounded Context schemas. |
| `packages/local-db` | Client IndexedDB mappings | **REFACTOR** | Add missing `outbox` and `eventStore` Dexie tables. |
| `packages/repositories`| Postgres/SQLite repositories | **REFACTOR** | Remove `parseInt` casts and restore standard `.save()` methods. |
| `packages/events` | Messaging infrastructure | **REWRITE** | Replace in-memory subscriptions with BullMQ Redis queues. |
| `packages/sync` | Synchronization engine | **REWRITE** | Connect fetch loops, conflict resolvers, and watermarks. |
| `packages/sales` | Sales aggregate & calculations | **REWRITE** | Decouple payment states, use Shared Kernel primitives. |
| `packages/inventory` | Stock ledgers & transfers | **REWRITE** | Decouple product entities, route movements via ledger. |
| `packages/catalog` | Product descriptors | **REFACTOR** | Support variant attributes and price list UUID mappings. |
| `packages/crm` | Customer credit & loyalty | **REWRITE** | Implement Khata balances ledger. |
| `packages/procurement`| Suppliers & PO workflows | **REWRITE** | Implement PO state machine transitions. |
| `packages/audit` | Legacy audit logs | **DELETE** | Consolidate into platform services and database `audit_logs` schema. |
| `packages/master-data` | Legacy master data | **DELETE** | Redundant. Consolidate into Catalog. |
| `packages/permissions` | Legacy permissions | **DELETE** | Consolidate into Identity RBAC evaluators. |
| `packages/pricing` | Legacy pricing | **DELETE** | Consolidate into Catalog Pricing lists. |
| `packages/tax` | Legacy tax | **DELETE** | Consolidate into Catalog Tax categories. |
| `packages/validation` | Legacy validations | **DELETE** | Move Zod validators into Command/Query DTO handlers. |
| `packages/settings` | Legacy settings | **DELETE** | Consolidate into Platform settings. |
| `packages/finance` | Legacy finance | **DELETE** | Consolidate into Accounting context. |
| `packages/ui` | Legacy UI primitives | **DELETE** | UI components belong strictly in presentation apps. |
| `packages/hardware` | Legacy printing helpers | **DELETE** | Consolidate into Printing context. |

---

## 4. File Classification Matrix

### A. Packages & Libraries

| File Path | Responsibility | Class | Rationale |
| :--- | :--- | :---: | :--- |
| `packages/platform/src/domain/Money.ts` | Currency value object | **REFACTOR** | Move to `@app/shared` (Shared Kernel). |
| `packages/platform/src/domain/Quantity.ts` | Quantity value object | **REFACTOR** | Move to `@app/shared` (Shared Kernel). |
| `packages/platform/src/domain/AggregateRoot.ts`| Base aggregate type | **REFACTOR** | Move to `@app/shared` (Shared Kernel). |
| `packages/platform/src/messaging/CommandBus.ts` | Command dispatcher | **REWRITE** | Replace transient `Set` with Redis for idempotency. |
| `packages/events/src/EventBus.ts` | Messaging bus | **REWRITE** | Replace in-memory subscriptions with BullMQ Redis queues. |
| `packages/sync/src/ReplicationEngine.ts` | Sync dispatch loop | **REWRITE** | Remove mock comments; connect network calls. |
| `packages/sync/src/repositories/ProductRepository.ts`| Duplicate repository | **DELETE** | Violates Single Repository rule. Delete to prevent bypasses. |
| `packages/inventory/src/domain/Product.ts` | Duplicate product model| **DELETE** | Domain leak. Products belong in the Catalog context. |
| `packages/sales/src/domain/Sale.ts` | Sale aggregate | **REWRITE** | Decouple payment state; use Money/Quantity value objects. |
| `packages/repositories/src/postgres/PgInventoryRepository.ts`| Inventory storage | **REFACTOR**| Remove `parseInt` casts on product/location UUIDs. |

### B. Applications & Services

| File Path | Responsibility | Class | Rationale |
| :--- | :--- | :---: | :--- |
| `services/api/src/routes/v2/products.ts` | API routing controller | **REWRITE** | Dispatches must route through Command/Query buses; remove direct repository lookups. |
| `services/api/src/services/ReplicationApplicationService.ts`| Sync projections handler | **REWRITE**| Remove synchronous projection updates; route changes via outbox background workers. |
| `apps/web/src/db/repositories/DexieProductRepository.ts`| Duplicate client repo | **DELETE** | Violates Single Repository rule. |

### C. Workspace Configurations & Scripts

| File Path | Responsibility | Class | Rationale |
| :--- | :---: | :---: | :--- |
| `fix-repos.js` | Temp utility script | **DELETE** | Legacy experiment. |
| `inject_logger.js` | Temp logger script | **DELETE** | Legacy experiment. |
| `swagger-inject.js` | Temp swagger utility | **DELETE** | Legacy experiment. |

---

## 5. Architectural Violations Log

### Finding 01: Context Layer Leaks
* **Evidence**: `CatalogProduct.ts` uses flat numbers (`price: number`) instead of `Money` value objects, and `Product.ts` inside `packages/inventory` calculates taxes via raw floats.
* **Violation**: Violates Domain Purity and the Money policy.
* **Risk**: Medium.

### Finding 02: Duplicate Repositories (Repository Bypass)
* **Evidence**: Repositories are implemented inside `packages/sync/src/repositories/` and `apps/web/src/db/repositories/` in addition to `packages/repositories/`.
* **Violation**: Violates the Single Repository Rule.
* **Risk**: High.

### Finding 03: API Controller Pipeline Bypass
* **Evidence**: Fastify routes in `services/api/src/routes/v2/` directly import repositories and run database operations, bypassing the Query/Command buses.
* **Violation**: Violates the Application Pipeline and CQRS separation.
* **Risk**: High.

---

## 6. Risk Assessment & Recovery Order

### A. Risk Levels
* **High**: API Pipeline Bypasses, Duplicate Repositories, UUID-to-Integer casting errors.
* **Medium**: InMemory EventBus limits, missing outbox SQLite tables.
* **Low**: Cleanups of script config files.

### B. Recovery Order
1. **Cleanup**: Execute Phase 2.0B (delete legacy packages, delete scripting helper files, ensure monorepo compiles).
2. **Shared Kernel (Step 2A)**: Implement `@app/shared` containing result and money/quantity primitives.
3. **Core Infrastructure (Step 2B)**: Implement command buses and outbox transaction listeners.

---

## 7. Recommended Cleanup Plan (Phase 2.0B)
* **Action 1**: Delete temporary root-level files (`fix-repos.js`, `inject_logger.js`, `swagger-inject.js`, `dump_schema.js`).
* **Action 2**: Delete redundant directories under `packages/` (`audit`, `master-data`, `permissions`, `pricing`, `tax`, `validation`, `settings`, `finance`, `ui`, `hardware`).
* **Action 3**: Remove duplicate repositories from the sync package (`packages/sync/src/repositories/`) and client app (`apps/web/src/db/repositories/`).
* **Action 4**: Update workspace dependencies in `pnpm-workspace.yaml` and run compilation audits to ensure baseline packages compile.

---

## 8. Certification

```text
CODE RECOVERY AUDIT COMPLETED

Every file audited: YES
Duplicates cataloged: YES
Deletions mapped: YES
Ready for Recovery 2.0B Cleanup: YES
```
