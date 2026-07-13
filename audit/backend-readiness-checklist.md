# Backend Readiness Checklist

This checklist tracks backend verification states against the target release criteria.

| Subsystem | Requirement | Status | Evidence / Details |
|---|---|---|---|
| **Compilation** | Monorepo builds successfully | **FAIL** | Circular dependency cycle in pnpm graph (`@app/inventory` <-> `@app/repositories`). |
| **Type Check** | Zero type errors across packages | **FAIL** | Multiple type mismatches in `SaleHandlers.ts` and stale imports in test suites. |
| **POS Checkout** | Successful API execution of checkout | **FAIL** | Call to non-existent `completeSaleWorkflow` crashes the backend routes. |
| **Product Save** | Direct backend repository saves | **FAIL** | `PgProductRepository.save()` throws deprecation errors, breaking the command execution. |
| **Sync Push** | Accepts batch push payload | **FAIL** | Ignores product snapshot projections due to `CatalogProduct` vs `Product` name mismatch, and inventory projections are not implemented. |
| **Security** | Authentication required globally | **FAIL** | preHandler `verifyAuth` defaults to a mock admin user if the token header is missing. |
| **Replay** | Capability to rebuild read models | **FAIL** | `ReplayEngine` is dead code. No event store table exists in Dexie to source events. |
| **Database** | True Postgres support | **PARTIAL** | Core schema uses PGlite file database locally instead of Docker/External Postgres database. |
