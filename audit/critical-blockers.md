# Critical Blockers (P0 / P1)

These issues are showstoppers that prevent release and must be fixed before freezing the backend.

### 1. Global Authentication Bypass (P0 - Security)
- **Description**: The `verifyAuth` preHandler hook falls back to a mock administrator user if the Bearer token header is missing.
- **Location**: `services/api/src/plugins/auth.ts`
- **Impact**: Any user can access secure database endpoints and sync APIs without authentication.
- **Recommended Fix**: Throw a 401 Unauthorized exception immediately if the authorization header is missing or invalid.

### 2. Dual Sync Engines & Fake Sync (P0 - Sync Engine)
- **Description**: The frontend runs a fake sync engine heart-beat that intercepts and archives `db.sync_operations` locally, meaning checkouts and product creations never reach the Postgres backend.
- **Location**: `apps/web/src/lib/sync.ts` and `packages/sync/src/SyncEngine.ts`
- **Impact**: POS sales and product creations are completely locked to the client device and are never synchronized.
- **Recommended Fix**: Wire POS and Products to use the event-sourced repositories that write to `db.outbox_events`, and remove the fake sync engine.

### 3. Backend Checkout API Crash (P0 - POS)
- **Description**: The backend sales and POS routes call `completeSaleWorkflow.execute()`, which is never registered in the Fastify dependency registry.
- **Location**: `services/api/src/routes/v2/sales.ts` and `routes/v2/pos.ts`
- **Impact**: Invoking checkout directly on the API throws a `TypeError` and crashes.
- **Recommended Fix**: Build and register the checkout workflow or register the `CompleteSaleHandler` command to process checkout requests.

### 4. Deprecated Repository save() Exception (P1 - Repository)
- **Description**: `PgProductRepository.save()` and `PgSaleRepository.save()` throw errors because the author deprecated them in favor of `upsertSnapshot()`.
- **Location**: `packages/repositories/src/postgres/PgProductRepository.ts` and `PgSaleRepository.ts`
- **Impact**: Backend command handlers (like `CreateProduct` and `CompleteSale`) fail when trying to save aggregates directly.
- **Recommended Fix**: Re-enable `save()` implementations on the Postgres repositories.

### 5. Circular Dependency Cycle (P1 - Workspace)
- **Description**: Circular build relationship between `@app/inventory` and `@app/repositories` blocks the global pnpm/turbo compiler.
- **Location**: `packages/inventory/package.json` and `packages/repositories/package.json`
- **Impact**: Workspace cannot build.
- **Recommended Fix**: Move repository interfaces (e.g. `IProductRepository`) out of the infrastructure package and into the domain packages.
