# Phase 7 â€” Projection Audit Report

## Projection Audit

### 1. Rehydration
- **Status**: **PARTIAL**
- **Root Cause**: Projections like `POSCatalogProjection` are rehydrated from Dexie database snapshot tables (e.g. `db.products`), not from events.

### 2. Replay & Rebuild
- **Status**: **BROKEN**
- **Root Cause**: 
  - There is no local Event Store table in Dexie. Deleting the snapshots and attempting to replay events is impossible because the event history is not retained locally once synced.
  - `ReplayEngine.ts` in the platform package is dead code (never exported or executed).
- **Impact**: If database snapshots are corrupted, there is no way to rebuild the state locally from events.
