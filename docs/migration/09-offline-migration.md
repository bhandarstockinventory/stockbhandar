# 09. Offline Migration Plan

Offline functionality is the core differentiator of this platform. We must transition the current naive queue to a robust, conflict-resolving sync engine.

## 1. Current State vs Target State

| Aspect | Current Sync Engine | Target Sync Engine |
| :--- | :--- | :--- |
| **Queueing** | `sync_queue` table (SQLite). Appends raw payloads (e.g., `{ action: 'create_sale', data: {} }`). | `SyncQueueRepository`. Appends strictly validated (Zod) Command payloads. |
| **Push Trigger** | Polling loop every few seconds in `syncService.js`. | React Native Background Fetch + NetInfo triggers. |
| **Conflict Strategy** | Server "Last Write Wins" (Blind overwrite). | Client UUID + Server Sequence Number. Server is arbiter. |
| **Stock Adjustments** | Server executes raw `-1` SQL. | Event-Sourcing. Client sends `StockAdjusted` command. Server calculates net state. |
| **Pull Sync** | `GET /sync/pull` fetches records newer than `last_sync_timestamp`. | `GET /sync/pull?since={sequence_number}`. Pulls precise deltas. |

## 2. Migration Strategy (Zero Downtime)

### Step 1: Interface the Current Engine
- Do not rewrite `syncService.js` yet.
- Extract its functions behind a generic `SyncService` Interface (`push()`, `pull()`, `enqueue()`).

### Step 2: Formalize Payloads (Zod)
- Introduce `@app/validation`.
- Update the mobile app so that before inserting into `sync_queue`, it validates the payload against a Zod schema. 
- *Why:* Prevents the client from generating bad offline data that the server will later reject.

### Step 3: Implement Sequence Numbers (Backend)
- Add a `sequence_number` (BIGINT) column to `businesses` or use a specialized outbox table.
- Update PostgreSQL triggers so that every insert/update increments the sequence number.
- Update `GET /sync/pull` to accept `sequence_number` alongside `timestamp`.

### Step 4: Swap the Client Engine
- Rewrite the `syncService.js` to use sequence numbers.
- Utilize IndexedDB wrappers (for Web) and Expo-SQLite (for Mobile) behind the same `SyncQueueRepository` interface.

## 3. SQLite Schema Evolutions Required
- `sync_queue` table needs `retry_count`, `last_error`, and `idempotency_key` (UUID) columns to prevent duplicate processing on flaky 2G networks.
