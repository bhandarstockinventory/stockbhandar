# Retail OS V2 Architectural Drift Analysis

This document identifies architectural drift and technical debt in the current Custom POS codebase compared to the canonical specification. It establishes concrete remedies to be executed during Phase 2 (Platform Recovery & Backend Stabilization).

---

## 1. Primary Areas of Drift

### A. Bypassing Command / Query Buses in UI
* **Drift**: The React components and custom React hooks in `apps/web` bypass the CQRS bus completely. Instead, they directly import repository instances and call CRUD methods.
* **Code Evidence**: In [useProducts.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/apps/web/src/hooks/api/useProducts.ts#L27-L36):
  ```typescript
  import { productRepo } from '../../lib/sync';
  // ...
  const products = await productRepo.getAll();
  // ...
  return await productRepo.create(data);
  ```
* **Impact**: UI components are tightly coupled to data access implementations. Any change in storage structure requires refactoring all related UI files. No business rules or validation schemas are executed in command handlers.

### B. Duplicate Repositories
* **Drift**: Multiple competing implementations of repositories exist for the same domain models.
* **Code Evidence**:
  - `DexieProductRepository` exists in `apps/web/src/db/repositories/DexieProductRepository.ts`.
  - `ProductRepository` is defined in the shared package `@app/sync` (referencing a storage adapter).
  - `PgProductRepository` is defined in `packages/repositories/src/postgres/PgProductRepository.ts`.
* **Impact**: Duplicate data-mapping logic and inconsistent implementations of product CRUD. A product creation on the client follows a completely different code path than on the backend server.

### C. Deprecated & Throwing Save Methods
* **Drift**: The server-side PostgreSQL repositories throw errors on `save()` and force callers to use `upsertSnapshot()`, which operates as an asynchronous event consumer rather than standard transactional Command/UoW execution.
* **Code Evidence**: In [PgProductRepository.ts](file:///c:/Users/skhad/Desktop/Custom%20POS/packages/repositories/src/postgres/PgProductRepository.ts#L6-L9):
  ```typescript
  async save(product: any): Promise<any> {
    throw new Error('save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.');
  }
  ```
* **Impact**: Breaks the Clean Architecture write sequence. Handlers cannot orchestrate transactional aggregate modifications via `.save()`.

---

## 2. Phase 2 Recovery Action Plan (Remedies)
To enforce the canonical architecture freeze, the following refactoring actions must be executed in Phase 2:
1. **Unify Repositories**: Consolidate all database access. Define interfaces in `packages/repositories` and implement exactly one repository per persistence type (Drizzle Postgres for cloud API, SQLite for mobile, Dexie/IndexedDB for web client). Remove the legacy repositories in `@app/sync`.
2. **Implement CQRS Bus in Client**: Migrate UI hooks (such as `useCreateProduct`) to dispatch commands via a client-side Command Bus rather than directly invoking repositories.
3. **Restore transactional save()**: Refactor server-side `PgProductRepository.save()` to support saving domain aggregates directly, wrapping the write and event outbox insertions in a PostgreSQL database transaction.
4. **Delete Legacy CRUD Controllers**: Fastify controllers must only accept API requests, validate via Zod, dispatch to a Command/Query Bus, and return standard payloads. Remove any controllers executing inline database queries.
