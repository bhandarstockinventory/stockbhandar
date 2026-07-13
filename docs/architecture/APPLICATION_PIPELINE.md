# Application Runtime Pipeline

This document defines the runtime execution path for transactions and queries in Retail OS V2. Every operation must follow this flow. No layer bypasses are permitted.

---

## 1. Pipeline Flow Diagram

```text
  [ POS UI / Client ]
           │
           ▼
    [ Command DTO ]
           │
           ▼
     [ CommandBus ]
           │
           ▼
   [ Command Handler ]
           │
           ├─► Hydrate Aggregate (via Repository)
           ├─► Execute Business Rules (Aggregate)
           └─► Commit Changes (via Unit of Work)
                 │
                 ├─► Insert Aggregate State / Event Store (Postgres/SQLite)
                 ├─► Insert Transactional Outbox Table Row
                 └─► Database Commit (Atomic Transaction)
                       │
                       ▼
                 [ EventBus ]
                       │
                       ├─► Projection Builder ──► Update Read Projections
                       └─► Sync Engine ─────────► Push Outbox to Cloud API
```

---

## 2. Layer Specifications

### Layer 1: Command & Query DTOs
* **Responsibilities**: Packages parameters from client forms (JSON) into typed data structures.
* **Inputs**: Client raw payloads.
* **Outputs**: Validated, immutable Command or Query objects.
* **Forbidden**: Cannot access repositories or databases.
* **Failure Handling**: Synchronous validator exceptions (validation failures abort execution immediately).

### Layer 2: Command & Query Buses
* **Responsibilities**: Dispatches Commands and Queries to their registered Handlers. Enforces middleware logic (e.g. logging, telemetry, and idempotency checks).
* **Idempotency Check**: Queries the idempotency registry using the command's unique ID. If already processed, it returns the cached result.
* **Forbidden**: Cannot execute business rules directly.

### Layer 3: Command Handlers
* **Responsibilities**: Coordinates transaction execution:
  1. Hydrates the aggregate root from its Repository.
  2. Invokes the business methods on the aggregate.
  3. Registers the aggregate changes with the Unit of Work (UoW).
* **Inputs**: Validated Command DTO.
* **Outputs**: Result object (Success/Failure) or transaction identifier.
* **Forbidden**: Cannot execute SQL queries or directly update tables.

### Layer 4: Aggregate Roots
* **Responsibilities**: Enforces business invariants and emits domain events.
* **Inputs**: Domain primitives or Value Objects.
* **Outputs**: Mutated internal state and queued Domain Events.
* **Forbidden**: Cannot import repository interfaces or query databases. Must be pure domain logic.

### Layer 5: Unit of Work & Persistence
* **Responsibilities**: Wraps database queries in atomic transactions. Atomically writes the aggregate state, registers event entries in the `events` table (Event Store), and enqueues events to the `outbox` table.
* **Transaction Scope**: Single database transaction block.
* **Failure Handling**: On any database driver error, the transaction is rolled back, the outbox write is canceled, and a `PersistenceException` is thrown.
* **Offline Behaviour**: On client devices, commits are written to the local SQLite database.

### Layer 6: Event Bus & Projections
* **Responsibilities**: Dispatches domain events to background listeners.
* **Subscribers**: Projection builders subscribe to events and update denormalized read-model tables.
* **Forbidden**: Projections must never write back to the write-model tables or re-trigger aggregate commands.
* **Failure Handling**: Failed projection updates are retried in the background using BullMQ.
