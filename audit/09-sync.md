# Phase 9 â€” Sync Engine Audit Report

## Sync Audit

### 1. Duplicate Sync Architectures
- **Status**: **BROKEN**
- **Root Cause**: The client runs **two sync heartbeats** simultaneously:
  - `db/SyncEngine.ts` (Real): processes `db.outbox_events` and pushes to `/v2/sync/push`.
  - `@app/sync` (Fake): processes `db.sync_operations`, immediately mocks a success status, and archives them locally without making network calls.
- **Impact**: Since UI checkout and product creation queue operations in `db.sync_operations`, they are processed by the fake engine and never synced to the server.

### 2. Backend Snapshot Projection Mismatches
- **Status**: **BROKEN**
- **Root Cause**:
  - Mismatch: The backend replication switch checks for `case 'Product'`, but the event aggregateType is `CatalogProduct`. All product events are ignored.
  - Missing inventory handlers: Backend sync does not process `StockReceived` or `StockAdjusted` events, leaving PostgreSQL inventory tables out-of-date.
