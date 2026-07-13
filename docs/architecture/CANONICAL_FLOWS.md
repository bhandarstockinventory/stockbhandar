# Retail OS V2 Canonical Architecture Flows

This document defines the execution sequence and layer transitions for all read and write operations. The architecture strictly forbids bypassing layers or establishing duplicate execution paths.

---

## 1. Write Execution Path (Commands)
Every state mutation must progress through this single vertical path.

```mermaid
sequenceDiagram
    participant UI as Presentation (UI View)
    participant Bus as Command Bus
    participant Handler as Command Handler
    participant Agg as Domain Aggregate
    participant Repo as Repository Interface
    participant UoW as Unit Of Work / DB
    participant Outbox as Outbox Queue / Worker
    participant Event as Event Bus

    UI->>Bus: Dispatch(Command)
    Bus->>Handler: Route to registered handler
    Handler->>Handler: Validate Input Schema (Zod)
    Handler->>Repo: Load Domain Aggregate (by ID)
    Repo-->>Handler: Return Aggregate State
    Handler->>Agg: ExecuteAction(Payload)
    Note over Agg: Enforces business invariants
    Agg->>Agg: Mutate State & Record Domain Event
    Handler->>Repo: Save(Aggregate)
    Handler->>UoW: Commit Transaction
    Note over UoW: Commits Aggregate mutations AND Outbox events atomically
    UoW->>Outbox: Push Domain Events to Outbox
    UoW-->>Handler: Transaction Success
    Handler-->>UI: Return void (Operation acknowledged)
    
    Note over Outbox: Async processing by Outbox Worker
    Outbox->>Event: Publish events to Event Bus
```

### Flow Breakdown (Write)
1. **Presentation Layer**: User triggers action (e.g., clicks "Pay"). UI constructs a Command object carrying a payload (e.g., `CompleteSaleCommand`).
2. **Command Bus**: Validates that the user has the required permission, then routes the command to the single registered `CommandHandler`.
3. **Command Handler**: Parses and validates the payload schema using Zod. Fetches the target aggregate from its **Repository** (e.g. `SaleRepository`).
4. **Domain Aggregate**: Enforces invariants (e.g., checks if total payments match total cost). If successful, mutates state and appends a `SaleCompleted` Domain Event to its local event list.
5. **Unit Of Work (UoW)**: Enforces that DB insertions and Outbox queue entries are committed within a single database transaction. This prevents events from being emitted if the database save fails, or vice versa.
6. **Outbox Worker**: An asynchronous background processor polls the Outbox table and publishes events to the Event Bus (BullMQ/Redis) for cross-context projections.

---

## 2. Read Execution Path (Queries)
Reads are strictly separated from writes (CQRS). Queries fetch pre-aggregated projections.

```mermaid
sequenceDiagram
    participant UI as Presentation (UI View)
    participant Bus as Query Bus
    participant Handler as Query Handler
    participant Proj as Projection / Read Model
    participant DB as SQLite / PostgreSQL

    UI->>Bus: Dispatch(Query)
    Bus->>Handler: Route to registered handler
    Handler->>Proj: QueryDetails(Filters)
    Proj->>DB: Exec SELECT * FROM read_model
    DB-->>Proj: Rows returned
    Proj-->>Handler: Return DTO (Data Transfer Object)
    Handler-->>UI: Return result payload
```

### Flow Breakdown (Read)
1. **Query Bus**: Accepts the query (e.g. `GetLowStockQuery`) and routes it to the handler.
2. **Query Handler**: Evaluates read permissions and delegates to the Projection layer.
3. **Projection**: Directly queries the denormalized read-model tables (Postgres on Cloud, SQLite on Mobile client) using database-optimized SELECT operations.
4. **UI Update**: UI receives clean DTOs. No business rules are evaluated. The UI simply renders the data.

---

## 3. Client to Cloud Integration Flow
During offline operations, local SQLite acts as the primary UoW and Outbox.

```text
               CLIENT (Offline SQLite)                      CLOUD (Postgres)
     +─────────────────────────────────────────+        +───────────────────────+
     | POS UI  ──► CompleteSaleCommand         |        |                       |
     |            │                            |        |                       |
     |            ▼                            |        |                       |
     | Local SQLite: INSERT sales              |        |                       |
     | Local SQLite: INSERT sync_queue (outbox)|        |                       |
     |            │                            |        |                       |
     |            ▼ (Network Connection OK)    |        |                       |
     | SyncService.push()                      ├───────►| API: POST /sync/push  |
     |                                         |        |        │              |
     |                                         |        |        ▼              |
     |                                         |        | Transaction:          |
     |                                         |        | INSERT cloud_sales    |
     |                                         |        | INSERT cloud_outbox   |
     |                                         |        |        │              |
     |                                         |        |        ▼              |
     | SyncService.markCompleted()             |◄───────┤ 200 OK Response       |
     +─────────────────────────────────────────+        +───────────────────────+
```
* The client writes directly to SQLite and enqueues the action into the local sync queue.
* When the internet is restored, the `SyncService` pushes the queued command payloads to the `/sync/push` cloud API.
* The API runs the commands on the cloud PostgreSQL instance, publishes to the server outbox, and sends a success confirmation, enabling the client to mark the sync items as completed.
