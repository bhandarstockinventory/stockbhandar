# Architecture Compliance Checklist

This document defines the repeatable certification standard that every Bounded Context in the Retail OS platform must satisfy before it can be marked as **FROZEN** in the implementation boards and dashboards.

---

## 1. Domain Layer Compliance

- [ ] **Aggregate Boundaries**:
  - The aggregate root is the sole entry point for state changes.
  - Entities and value objects inside the boundary are protected and not directly mutated from outside.
- [ ] **No Aggregate References**:
  - Aggregates reference other aggregates strictly by id strings (UUIDs) — never by direct object references or memory pointers.
- [ ] **Value Objects**:
  - Concept boundaries (e.g. `Money`, `Quantity`, `Barcode`) are modeled as immutable Value Objects.
- [ ] **Extracted Policies**:
  - Complicated business rules, validations, and gates are encapsulated inside stateless Domain Policies rather than bloating the aggregate methods.
- [ ] **Domain Services**:
  - Cross-aggregate rules (e.g. barcode uniqueness checks, price resolutions) are extracted into dedicated Domain Services.
- [ ] **Complete Domain Events**:
  - Aggregates record domain events capturing every business state transition. Events are class-based structures extending `DomainEvent`.

---

## 2. Application Layer Compliance

- [ ] **Command/Query Separation (CQRS)**:
  - Command handlers are strictly task-focused and return `void` (or simple identities/acknowledgments). They only mutate state.
  - Queries are read-only and fetch data from optimized read-model projections rather than traversing aggregate roots.
- [ ] **Transactional Boundaries**:
  - Command execution is bound to exactly one database transaction coordinated by `IUnitOfWork`.
- [ ] **DTO Boundaries**:
  - Commands and Query results are passed using plain Data Transfer Objects (DTOs) to prevent leakage of rich domain state outside the bounded context.

---

## 3. Infrastructure Layer Compliance

- [ ] **Repository Interfaces**:
  - Repositories extend the generic `IRepository<T>` interface.
- [ ] **Data Mappers**:
  - Mapper classes translate database entities (e.g. Drizzle or SQLite tables) to rich domain aggregates (hydration/reconstitution) and vice versa, preserving encapsulation.
- [ ] **Specification Support**:
  - Query repositories implement `findMatching(specification)` to filter entities dynamically without hardcoded SQL queries.
- [ ] **Tenant Isolation**:
  - All database queries and repositories enforce tenant-scoping parameters (`tenantId`) to guarantee absolute data segregation.
- [ ] **Optimistic Concurrency**:
  - Aggregates check the `version` field on save to prevent concurrent modification conflicts.

---

## 4. Offline & Sync Engine Compliance

- [ ] **Conflict Resolution Policy**:
  - Every aggregate defines its `conflictPolicy()` ('ServerWins', 'ClientWins', 'Merge', or 'Immutable') to instruct the replication engine on handling sync collisions.
- [ ] **Projection Rebuild Support**:
  - Read-model projections can be fully reconstructed from scratch by replaying the local/remote event streams.
- [ ] **Sync Replay Tests**:
  - Sync handlers correctly process outbox messages and verify eventual consistency once connection is restored.

---

## 5. Testing & Verification Compliance

- [ ] **Isolated Unit Tests**:
  - Verify all domain model invariants, value object calculations, and exceptions.
- [ ] **Workflow Certification**:
  - Ensure end-to-end command handler execution is verified (Setup $\rightarrow$ Run $\rightarrow$ Check outbox $\rightarrow$ Verify projection).
- [ ] **Offline & Concurrency Tests**:
  - Test mock network partitions and verify that concurrent edits throw optimistic concurrency errors or merge clean states based on conflict policy.
- [ ] **Performance Benchmarks**:
  - Verify lookups and reads remain fast under massive datasets.

---

## 6. Freeze Phase Compliance

- [ ] **Build Stable**: Monorepo compilation (`pnpm -r build`) compiles cleanly without type errors.
- [ ] **Lint & Format Passed**: Lint rules and formatting checks pass.
- [ ] **Test Coverage**: All vitest certification test suites pass.
- [ ] **Documentation Complete**: The README and architectural documents are synchronized.
