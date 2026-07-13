# Backend Module Certification

This document establishes the mandatory certification gates that every module (e.g. Catalog, Inventory, CRM, POS, Accounting) must pass before it is declared complete and frozen.

---

## 1. Gated Certification Checklist

A module is declared **CERTIFIED** and **FROZEN** only when all checks evaluate as **PASS**:

### A. Domain & Business Rules Gate
* [ ] **PASS / FAIL**: **Aggregate Invariants**: Aggregates enforce all business invariants (e.g. outstanding credit limit checks in Customer, negative stock blocks in Inventory).
* [ ] **PASS / FAIL**: **Value Objects**: Domain values (e.g. SKU formatting, Money precision, phone validation) are encapsulated in value objects.
* [ ] **PASS / FAIL**: **Domain Events**: Every state change triggers a typed domain event.
* [ ] **PASS / FAIL**: **Infrastructure Separation**: No references to database clients (Drizzle/Dexie) or HTTP frameworks inside the domain package.

### B. Application & Architecture Gate
* [ ] **PASS / FAIL**: **Command & Query Isolation**: Use cases are triggered strictly via Commands and Queries dispatched to the buses.
* [ ] **PASS / FAIL**: **No Repository Bypasses**: Handlers modify domain state via repositories only. Cross-context queries target read-model projections.
* [ ] **PASS / FAIL**: **Unit of Work**: Database operations run inside transactional boundaries managed by the UoW.
* [ ] **PASS / FAIL**: **Outbox Integration**: Domain events write to the `outbox` table in the same transaction block as the aggregate.

### C. Offline & Replication Gate
* [ ] **PASS / FAIL**: **Local Database Mapping**: Tables register correctly in the client Dexie schema.
* [ ] **PASS / FAIL**: **Sync Processing**: Outbox events synchronize to the server using the push/pull endpoints.
* [ ] **PASS / FAIL**: **Conflict Resolution**: Watermarks update correctly, and concurrency rules resolve sync conflicts.

### D. Testing & Quality Gate
* [ ] **PASS / FAIL**: **Unit Test Coverage**: Aggregates and policies have 100% test coverage.
* [ ] **PASS / FAIL**: **Integration Tests**: Command Handlers are verified with integration tests using PGlite or SQLite.
* [ ] **PASS / FAIL**: **Performance Targets**: Operational latency targets are verified:
  - Product barcode scan lookup: `< 20ms`.
  - Inventory stock level queries: `< 10ms`.
  - POS checkout transaction: `< 100ms`.

---

## 2. Gated Lifecycle State

```text
Implementation ──► Testing ──► Certification ──► Freeze ──► Next Module
```
* **Status**: A module cannot begin implementation until all previous dependencies in the roadmap are certified and frozen.
* **Module Freeze**: Once frozen, code changes are restricted to critical bug fixes.
