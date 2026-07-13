# Retail OS V2 Backend Conformance Report

This document reports the technical findings of the engineering audit of the current backend and client synchronization infrastructure. It details compliance failures against the frozen Product and Architecture Specifications.

---

## 1. Conformance Findings Audit

### Finding 01: Relational Schema Primary Key Type Mismatch
* **Evidence**: The database schema declares the primary keys of core tables (e.g. `businesses`, `users`, `locations`, `suppliers`, `purchase_orders`) as integer serials (`serial().primaryKey()`), instead of UUIDs.
* **Specification Reference**: [RetailOS_Data_Model.md Section 2 (Core Relational Constraints)](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Data_Model.md#L20-L30)
* **Implementation File**: [schema.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/database/src/schema.ts#L6-L15)
* **Current Behaviour**: Core entities use auto-incrementing integer keys on the Postgres server, while local SQLite databases require clients to pre-generate records. This leads to primary key type mismatches and ID synchronization collision vectors.
* **Expected Behaviour**: All primary and foreign keys (except database-level transaction sequence numbers) are UUID v4 string columns.
* **Severity**: CRITICAL
* **Recommended Fix**: Refactor `schema.ts` to replace all `serial("id")` and `integer("..._id")` references on relational tables with `uuid("id").primaryKey()` and `uuid("..._id")`. Generate and run database migration scripts.

---

### Finding 02: Database Transaction Write ID Parsing Crashes
* **Evidence**: The repository layer parses string IDs into decimal numbers using `parseInt(id, 10)` before execution.
* **Specification Reference**: [RetailOS_Data_Model.md Section 3 (H. stock_moves)](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Data_Model.md) and [REPOSITORY_MATRIX.md Section 2](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/REPOSITORY_MATRIX.md)
* **Implementation File**: [PgInventoryRepository.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/repositories/src/postgres/PgInventoryRepository.ts#L12-L13)
* **Current Behaviour**:
  ```typescript
  const productIdNum = parseInt(state.productId as string, 10);
  const locationIdNum = parseInt(state.locationId as string, 10);
  ```
  Since `productId` is a UUID string (e.g. `'c001c234-...'`), executing `parseInt` returns `NaN`. Inserting `NaN` into the database throws a SQL parser exception, crashing the execution process.
* **Expected Behaviour**: Repositories accept and query UUID strings directly without numeric type conversions.
* **Severity**: CRITICAL
* **Recommended Fix**: Remove all `parseInt` conversions from `PgInventoryRepository.ts` and ensure foreign keys in schema definitions are cast as UUIDs.

---

### Finding 03: Missing Sync Pull REST Endpoints
* **Evidence**: The API sync routing declares `/push` and `/status` handlers, but completely lacks a `/pull` route.
* **Specification Reference**: [SYNC_ARCHITECTURE.md Section 2 (Sync Communication Protocols)](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/SYNC_ARCHITECTURE.md)
* **Implementation File**: [sync.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/services/api/src/routes/v2/sync.ts)
* **Current Behaviour**: Offline clients are unable to pull incremental database updates (e.g. price drops or customer credit updates) from the server.
* **Expected Behaviour**: The API implements a `GET /sync/pull?since=x` endpoint returning incremental JSON delta changes since a specific watermark token.
* **Severity**: CRITICAL
* **Recommended Fix**: Add a `GET /pull` endpoint to `sync.ts` and implement a repository method on `PgSyncRepository` to fetch record updates.

---

### Finding 04: Commented Out Client Sync Engine Transport
* **Evidence**: The client replication engine comments out fetch requests, disabling network calls during sync runs.
* **Specification Reference**: [SYNC_ARCHITECTURE.md Section 2](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/SYNC_ARCHITECTURE.md)
* **Implementation File**: [ReplicationEngine.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sync/src/ReplicationEngine.ts#L25-L26) and [ReplicationEngine.ts:L57-L58](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/sync/src/ReplicationEngine.ts#L57-L58)
* **Current Behaviour**: Pushing local transaction logs and pulling server updates does not execute. Replication is mocked locally in memory.
* **Expected Behaviour**: The engine dispatches actual network calls to `/sync/push` and `/sync/pull`.
* **Severity**: CRITICAL
* **Recommended Fix**: Refactor `ReplicationEngine.ts` to remove the mock comments, use an HTTP client (e.g. Axios/fetch), and implement processing of real sync payloads.

---

### Finding 05: Unregistered Event Store & Outbox Local Tables
* **Evidence**: `DexieUnitOfWork` saves events and outbox messages to IndexedDB tables named `eventStore` and `outbox`, but these tables are not registered in the Dexie database schema.
* **Specification Reference**: [SYNC_ARCHITECTURE.md Section 1](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/SYNC_ARCHITECTURE.md)
* **Implementation File**: [RetailOSDatabase.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/local-db/src/RetailOSDatabase.ts#L19-L28) and [DexieUnitOfWork.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/local-db/src/DexieUnitOfWork.ts#L31-L32)
* **Current Behaviour**: Committing any transaction on the client triggers a Dexie crash error: `Table eventStore not found in database RetailOSDatabase`.
* **Expected Behaviour**: Local SQLite/IndexedDB structures register event store and outbox tables.
* **Severity**: CRITICAL
* **Recommended Fix**: Add `eventStore: 'id, aggregateId, type'` and `outbox: 'id, state'` definitions in the `RetailOSDatabase` constructor.

---

### Finding 06: Synchronous Read Model Projection Updates
* **Evidence**: The server replication endpoint directly projects sync changes using repository snapshot handlers inside the request-response thread.
* **Specification Reference**: [CANONICAL_FLOWS.md Section 1](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/CANONICAL_FLOWS.md) and [EVENT_MATRIX.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/EVENT_MATRIX.md)
* **Implementation File**: [ReplicationApplicationService.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/services/api/src/services/ReplicationApplicationService.ts#L62-L63)
* **Current Behaviour**: Read model projections (e.g. `upsertSnapshot`) run synchronously during the sync transaction request loop, increasing processing times and risking transaction rollbacks.
* **Expected Behaviour**: Projections are resolved asynchronously by BullMQ background workers subscribing to outbox events.
* **Severity**: HIGH
* **Recommended Fix**: Remove `this.projectEvent` call from the synchronous transaction loop in `ReplicationApplicationService.ts`. Publish events to outbox and process updates using BullMQ event handlers.

---

### Finding 07: In-Memory Idempotency Checking on Command Bus
* **Evidence**: The Command Bus implements idempotency tracking using a transient in-memory Javascript `Set`.
* **Specification Reference**: [ENGINEERING_HANDBOOK.md Section 2](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/ENGINEERING_HANDBOOK.md)
* **Implementation File**: [CommandBus.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/platform/src/messaging/CommandBus.ts#L13)
* **Current Behaviour**: Idempotency history is wiped whenever the server restarts, and fails to coordinate if the API runs on multiple instances.
* **Expected Behaviour**: Idempotency is verified using persistent records (e.g., in Redis or Postgres transaction tables).
* **Severity**: HIGH
* **Recommended Fix**: Refactor `CommandBus.ts` to verify idempotency keys against Redis or a persistent `idempotency_keys` table.
