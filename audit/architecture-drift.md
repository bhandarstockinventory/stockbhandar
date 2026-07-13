# Architecture Drift Register

This log tracks deviations between the planned system designs and the current code implementation.

| Feature Area | Planned Design | Current Implementation | Reason | Impact | Severity |
|---|---|---|---|---|---|
| **Offline Sync Engine**| Outbox event sync pushing to `/v2/sync/push` | Client runs a fake mock sync that discards and archives operations without network calls, alongside the real sync engine. | Uncompleted sync integration; quick testing fallback left in production. | Offline checkouts and products are never sent to the PostgreSQL backend. | **P0** |
| **CQRS Command Bus** | UI dispatches commands to the `commandBus` which delegates to event-sourced aggregates. | UI bypasses the `commandBus` entirely for Sales and Inventory, calling DTO repository methods directly. | Development shortcuts. | Bypasses calculations, validations, outbox transactions, and projection updates. | **P1** |
| **Query Bus** | Queries go through a Query Bus to decouple routes from projections/database. | Query Bus is completely unused and has 0 handlers. | Incomplete implementation. | Mismatch between clean architecture diagrams and code. | **P2** |
| **Procurement Domain** | DDD Aggregates emitting domain events. | Procurement uses transaction-style scripts and database entities directly, bypassing Event Sourcing and the Outbox. | Time constraints. | Offline support and sync are completely missing for GRN and PO workflows. | **P2** |
| **Calculation Pipeline**| All totals and money operations calculated through `CalculationPipeline`. | Bypassed or handwritten plain numeric multiplications in multiple routes and handlers. | Quick fixes. | Financial mismatches and Money class type validation crashes. | **P2** |
