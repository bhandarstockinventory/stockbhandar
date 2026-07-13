# Retail OS V2 Legacy Code Classification Audit

This document classifies every critical source file in the current Custom POS codebase. The classifications determine the refactoring actions to be executed during Phase 2 (Platform Recovery & Backend Stabilization).

---

## 1. Classification Definitions
* **KEEP**: The file follows the canonical architecture, contains pure business rules, or represents standard Clean Architecture layer bounds. No modifications needed.
* **DELETE**: Redundant, deprecated, or dead code. Must be removed from the monorepo.
* **REFACTOR**: The file contains structural errors (e.g. bypassed buses, business logic in UI, inline SQL in controllers) but is required. Must be modified to match the specification.
* **REPLACE**: Legacy custom solutions (e.g. custom sync repos, manual IndexedDB wrappers) that must be replaced by unified package implementations.
* **NOT IMPLEMENTED**: Features/files listed in the specification that do not exist yet in the codebase.

---

## 2. File Audit & Classifications

| File Path | Domain / Module | Action | Rationale / Remediation Steps |
| :--- | :--- | :---: | :--- |
| [`packages/sales/src/domain/Sale.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sales/src/domain/Sale.ts) | Sales POS | **KEEP** | Excellent DDD aggregate implementation. Enforces invariants and logs domain events correctly. |
| [`packages/sales/src/use-cases/CompleteSale.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sales/src/use-cases/CompleteSale.ts) | Sales POS | **KEEP** | Clean Command Handler executing within aggregate boundaries. |
| [`packages/repositories/src/postgres/PgProductRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/repositories/src/postgres/PgProductRepository.ts) | Catalog | **REFACTOR** | Re-enable the transactional `.save(product)` method. Remove deprecated bypasses like `upsertSnapshot()`. |
| [`packages/repositories/src/postgres/PgInventoryRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/repositories/src/postgres/PgInventoryRepository.ts) | Inventory | **REFACTOR** | Align save operations with transaction bounds and outbox event logging. |
| [`apps/web/src/routes/inventory/products.tsx`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/routes/inventory/products.tsx) | Catalog | **REFACTOR** | UI must not call direct repo-bound custom hooks. Update to dispatch command to the local Command Bus. |
| [`apps/web/src/hooks/api/useProducts.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/hooks/api/useProducts.ts) | Catalog | **REFACTOR** | Replace direct custom repo methods with queries and commands routed through client buses. |
| [`apps/web/src/lib/sync.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/lib/sync.ts) | Sync Engine | **REPLACE** | Replace local duplicate repositories with instances of the unified `@app/repositories` package. |
| [`apps/web/src/db/repositories/DexieProductRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/db/repositories/DexieProductRepository.ts) | Catalog | **DELETE** | Remove local Dexie repository. Local data access must utilize the unified SQLite/Dexie packages. |
| [`services/api/src/routes/v2/products.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/services/api/src/routes/v2/products.ts) | Catalog | **REFACTOR** | Strip controller-level direct DB writes. Update routes to act as thin gateways dispatching commands to the backend Command Bus. |
| [`services/api/src/routes/v2/sync.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/services/api/src/routes/v2/sync.ts) | Sync Engine | **REFACTOR** | Update `/sync/push` and `/sync/pull` payloads to strictly match the canonical Sync formats. |
| [`packages/sync/src/repositories/ProductRepository.ts`](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sync/src/repositories/ProductRepository.ts) | Sync Engine | **DELETE** | Legacy repository located in sync package. Delete to prevent duplicate data access points. |
| `packages/accounting/src/...` | Accounting | **NOT IMPLEMENTED** | Indian accounting ledger books, CGST/SGST/IGST splits, and Day Book logs are completely missing. Needs implementation in Phase 2. |
| `packages/hardware/src/printing/...` | Printing | **NOT IMPLEMENTED** | ESC/POS binary buffer formatters and thermal receipt templates are missing. Needs implementation in Phase 2. |
