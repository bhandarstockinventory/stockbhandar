# 15. Risk Assessment & Mitigation

This document registers the highest-risk modules, workflows, and refactors during the V2 migration, providing strict mitigation strategies.

## 1. High-Risk Workflows

### A. Offline Checkout & Sync (Extreme Risk)
- **Why:** If the sync engine refactor introduces a bug, local SQLite sales might be permanently stuck in the `sync_queue`, resulting in massive data loss for the user (and financial reporting failure).
- **Mitigation:**
  - Run the new `@app/sync` engine in "Shadow Mode" first. It processes payloads but logs the expected output instead of committing to PostgreSQL. Compare shadow logs against legacy Express sync logs.
  - Introduce an "Export Database" button on mobile early in Sprint 1, allowing users to email their raw SQLite DB to support if sync fails.

### B. Stock Deduction Decoupling (High Risk)
- **Why:** Currently, stock deducts synchronously in a single Postgres transaction during a sale. Sprint 4 moves this to an asynchronous BullMQ event. If Redis crashes or BullMQ fails, sales will process but stock will remain artificially high.
- **Mitigation:**
  - Implement Dead Letter Queues (DLQ) in BullMQ. Any failed `SaleCompleted` event must be retried with exponential backoff.
  - Build an "Audit Reconciliation" cron job that runs nightly, comparing total Sales against total Inventory Logs. If a discrepancy is found, it alerts the engineering team.

## 2. High-Risk Modules

### `mobile/src/features/pos/hooks/useCart.js` (High Risk)
- **Why:** Contains all the tax, discount, and unit-fraction math. If the extraction to `@app/sales` alters rounding logic by even 1 cent, GST reporting will fail, and users will lose trust.
- **Mitigation:**
  - Write 100+ unit tests against `useCart.js` *before* touching it. Capture every edge case (e.g., 3 items at $9.99 with a 15% discount and 18% GST).
  - The new `@app/sales/Sale` entity must pass this exact same test suite.

### `backend/middleware/auth.js` (High Risk)
- **Why:** Controls Tenant Isolation (`business_id`). If the migration to `@app/auth` causes `tenant_id` to resolve incorrectly, a user from Business A could see data from Business B (Catastrophic Data Breach).
- **Mitigation:**
  - Automated integration tests MUST assert that a JWT from Tenant A receives a 403 or empty array when attempting to fetch IDs owned by Tenant B.
  - Drizzle ORM wrapper must enforce RLS (Row Level Security) or mandatory `where()` clauses at the database level, creating a safety net if the controller logic fails.

## 3. High-Risk Dependencies

### React Native / Expo Upgrades
- **Why:** Migrating UI components to `@app/ui` might necessitate upgrading Expo or specific libraries (like `@shopify/flash-list`), which frequently causes native build failures on older Android devices.
- **Mitigation:**
  - Lock all package versions using `pnpm-lock.yaml`.
  - Only test UI extractions on physical Android devices (the primary user base), not just iOS simulators.
