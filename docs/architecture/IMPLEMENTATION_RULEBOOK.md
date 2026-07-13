# Implementation Rulebook

This document defines the rules of layer interactions in Retail OS V2. These boundaries are non-negotiable and are enforced to prevent architectural drift.

---

## 1. Forbidden Interactions

To preserve boundaries, the following code patterns are **STRICTLY FORBIDDEN**:

* **❌ Aggregate calls Aggregate**: Aggregates can only communicate asynchronously via outbox events or through coordination by an Application Service.
* **❌ Repository calls Repository**: Cross-context repository calls are blocked.
* **❌ Projection updates Aggregate**: Projection builders must only update read-optimized tables. They are barred from altering aggregate write tables or re-dispatching commands.
* **❌ Query updates Domain**: Query Handlers are read-only. Calling `.save()` repository methods or modifying state inside queries is blocked.
* **❌ UI calls Repository directly**: Frontends are forbidden from importing or calling database tables, SQL query builders, or repositories directly. All access must route through Command/Query buses.
* **❌ Infrastructure references React**: Backend adapters and system code must contain no UI details.
* **❌ React imports Domain**: Client presentation code is forbidden from importing aggregates or executing domain rules. It interacts strictly with DTOs, ViewModels, and command dispatches.
* **❌ Aggregate imports ORM/DB**: Domain models must contain no details about Drizzle, Dexie, SQLite, or PostgreSQL databases.

---

## 2. Mandatory Interactions

The following patterns are **MANDATORY** for all transactions and queries:

* **✓ UI $\rightarrow$ Commands**: UI mutations dispatch a Command DTO.
* **✓ UI $\rightarrow$ Queries**: UI read requests dispatch a Query DTO.
* **✓ Handler $\rightarrow$ Aggregate**: Command handlers retrieve, mutate, and register aggregate roots.
* **✓ Aggregate $\rightarrow$ Domain Events**: Aggregates record domain events on state changes.
* **✓ Repository persists Aggregate**: Repositories map aggregate states to database rows.
* **✓ UoW commits Aggregate**: Databases commit state updates inside UoW transactions.
* **✓ Outbox stores Events**: Domain events write to the `outbox` table in the same transaction block.
* **✓ EventBus publishes Events**: Outbox workers publish events to background event queues.
* **✓ Projection updates Read Models**: Background subscribers update denormalized projection tables.
* **✓ UI reads Projections**: Frontends query projections via the QueryBus to refresh data.
