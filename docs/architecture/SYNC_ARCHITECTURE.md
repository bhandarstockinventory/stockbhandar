# Retail OS V2 Offline-First Sync Architecture

This document defines the sync queue tables, HTTP protocol structures, watermark tracking, and conflict resolution algorithms powering the Retail OS V2 offline-first engine.

---

## 1. Client Sync Queue Schema
On the client (SQLite/IndexedDB), any command mutation that cannot execute directly in the cloud is processed locally. To ensure eventual consistency, the client writes the corresponding transaction to the local entity table *and* enqueues a sync record into a dedicated `sync_queue` table:

```sql
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,           -- Unique job UUID
  action_type TEXT NOT NULL,     -- E.g. 'SALE_CREATE', 'CUSTOMER_REGISTER'
  payload TEXT NOT NULL,         -- JSON stringified command arguments
  local_created_at INTEGER,      -- Epoch millisecond timestamp of local mutation
  sync_status TEXT DEFAULT 'PENDING' -- 'PENDING' | 'FAILED' | 'SYNCED'
);
```

---

## 2. Sync Communication Protocols
Sync is orchestrated via two HTTP routes called in sequence by the client background sync manager:

```text
  Client                                                      Server (API Gateway)
    │                                                                   │
    ├─── Step 1: Push Local Queue ─────────────────────────────────────►│
    │    POST /api/v2/sync/push                                         │
    │    Payload: Array of sync_queue records                           │
    │                                                                   │
    │◄───────────────────────────────────────────────── 200 OK Response ┤
    │    Acknowledges IDs successfully saved/applied                    │
    │                                                                   │
    ├─── Step 2: Pull Cloud Deltas ────────────────────────────────────►│
    │    GET /api/v2/sync/pull?since=10450                              │
    │    Parameter: Local tenant watermark sequence                     │
    │                                                                   │
    │◄───────────────────────────────────────────────── 200 OK Response ┤
    │    Payload: Array of entity row updates + new watermark           │
```

### A. POST `/api/v2/sync/push`
* **Request Headers**: `X-Tenant-ID`, Authorization JWT
* **Request Body**:
  ```json
  [
    {
      "id": "a001a234-bbbb-cccc-dddd-eeeeeeeeeeee",
      "action_type": "SALE_CREATE",
      "payload": {
        "id": "e001e234-1111-2222-3333-444444444444",
        "storeId": "s001s234-a1a1-a2a2-a3a3-a4a4a4a4a4a4",
        "grandTotal": 134.40,
        "items": [...]
      },
      "local_created_at": 1783935600000
    }
  ]
  ```
* **Response Body**:
  ```json
  {
    "status": "success",
    "appliedIds": ["a001a234-bbbb-cccc-dddd-eeeeeeeeeeee"],
    "failedIds": []
  }
  ```

### B. GET `/api/v2/sync/pull`
* **Request Parameters**: `since` (watermark number / server sequence token)
* **Response Body**:
  ```json
  {
    "newWatermark": 10485,
    "deltas": [
      { "table": "products", "op": "UPSERT", "data": { "id": "p123", "name": "Milk", "retail_price": 82.00 } },
      { "table": "customers", "op": "DELETE", "data": { "id": "c987" } }
    ]
  }
  ```

---

## 3. Conflict Resolution Algorithms
When multiple terminals update the same state offline, deterministic rules resolve conflicts.

### A. Last-Write-Wins (LWW) (Metadata & Profiles)
For static configurations (Product names, Customer profiles, Settings):
* Every database record carries an `updated_at` timestamp.
* When a record is upserted, the database compares the incoming timestamp against the existing record. The latest timestamp wins.
* If a client timestamp is skewed, the server clamps it to the server's current time to prevent future-dated locks.

### B. Commutative Delta Summing (Inventory Stock Moves)
To prevent stock calculations from failing during concurrent checkouts:
* Stock is calculated by summing stock moves:
  $$\text{Stock Level} = \sum \text{Stock Move Quantities}$$
* If two cashiers sell the same product offline simultaneously:
  - Cashier A logs: `StockMove(INTERNAL -> VIRTUAL_LOSS, Qty: -1)`
  - Cashier B logs: `StockMove(INTERNAL -> VIRTUAL_LOSS, Qty: -2)`
  - During sync, the server inserts *both* StockMove rows. Because addition is commutative, the total stock correctly decreases by $3$ without conflicts.
* **Negative Stock Reconciliation**: If total stock drops below zero on the server during merge, the server accepts the transaction, but issues an `AuditFlagged` event to highlight physical stock receipt discrepancies.
