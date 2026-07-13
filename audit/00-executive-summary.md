# Retail OS V2 â€” Factory Acceptance Test (FAT) & Functional Audit Report

## Executive Summary
This report summarizes the findings of the Factory Acceptance Test (FAT) and Functional Audit of the Retail OS V2 platform. Over a comprehensive review of the codebases, package configurations, runtime command flows, sync engine architectures, and security designs, we have analyzed the readiness of the system.

Our conclusion is definitive: **THE BACKEND IS NOT READY FOR A FEATURE FREEZE**. 
Multiple critical architectural drifts, missing domain models, event name mismatches, non-functional sync engine integrations, and severe security bypasses prevent the system from operating as a reliable, production-ready backend. The frontend is currently bypassing the core event-sourcing and command architectures, and direct backend API endpoints crash upon invocation.

### Critical Verdict
- **Backend Release Gate**: **FAIL**
- **Recommendation**: **DO NOT FREEZE**. Resolve the critical blockers identified in this report before freezing backend development or starting the frontend rebuild.

---

### Core Questions & Answers

1. **Can the platform boot successfully?**
   - **Answer**: **YES (Partial)**. The backend and frontend dev servers can boot. However, the workspace **cannot build** for production due to a circular package dependency between `@app/inventory` and `@app/repositories`.
   - **Evidence & Confidence**: 100% Confidence. Turborepo fails to run the `build` or `typecheck` pipelines due to the dependency cycle.

2. **Can every domain aggregate complete its lifecycle?**
   - **Answer**: **NO**.
     - Product and Customer aggregates can complete lifecycles in memory.
     - Sale aggregate logic is correct in memory but its handlers crash on backend repository saving.
     - Supplier, PurchaseOrder, and GoodsReceipt aggregates bypass `AggregateRoot` and do not participate in event-sourcing.
     - Register, Session, Payment, Return, Transfer, and Stock Count aggregates are **not implemented** as aggregate roots in the Domain layer.
   - **Evidence & Confidence**: 100% Confidence. Code inspection in `packages/`.

3. **Can every command execute successfully?**
   - **Answer**: **NO**. 
     - Direct product creation command (`CreateProduct`) crashes on the backend because `PgProductRepository.save()` is deprecated and throws an exception.
     - Checkout commands (`CompleteSale`) crash because `completeSaleWorkflow` is missing on `fastify.registry`.
     - Sales command handlers have type mismatches, passing plain objects instead of the `Money` class.
   - **Evidence & Confidence**: 100% Confidence. Execution traces and code inspection of Fastify route handlers.

4. **Can every query return correct data?**
   - **Answer**: **NO**. The backend `InventoryService` queries the products table expecting single-column fields like `price` and `stock`, but the DB schema has normalized these into separate tables. These queries return undefined or crash.
   - **Evidence & Confidence**: 100% Confidence. Mismatch between `InventoryService.hydrateProduct()` and `schema.ts`.

5. **Can projections be rebuilt entirely from events?**
   - **Answer**: **NO**.
     - On the frontend: There is no local Event Store table in Dexie (`RetailDB`), only an outbox. Once outbox events are synced, they are updated or deleted, meaning there is no full event history to replay.
     - On the backend: Projections are not used; the API queries normalized database snapshots directly.
   - **Evidence & Confidence**: 100% Confidence. Code inspection of `database.ts` and `ReplayEngine.ts`.

6. **Can the application operate fully offline?**
   - **Answer**: **YES (Local only)**. The frontend UI uses `@app/sync`'s repositories, which save to local Dexie tables.
   - **Evidence & Confidence**: 100% Confidence. Code inspection of `POS.tsx` and `ProductRepository.ts`.

7. **Can offline changes synchronize correctly to PostgreSQL?**
   - **Answer**: **NO**.
     - The web app is miswired to use the fake/mocked `SyncEngine` from `@app/sync` for products and sales. This fake engine immediately marks operations as `SUCCESS` and archives them locally without making HTTP requests.
     - Even if the real sync engine runs, the backend `ReplicationApplicationService` ignores product snapshots due to an aggregate name mismatch (`CatalogProduct` vs `Product`) and completely lacks handlers for inventory movements (`StockReceived`, `StockAdjusted`).
   - **Evidence & Confidence**: 100% Confidence. Code inspection of `ReplicationApplicationService.ts`, `POS.tsx`, and `SyncEngine.ts`.

8. **Can the platform recover from failures without data loss?**
   - **Answer**: **NO**. Deleting IndexedDB/Dexie snapshots causes permanent data loss of all archived offline sales and products because they are never synced to PostgreSQL and there is no event log to replay.
   - **Evidence & Confidence**: 100% Confidence. Verified database schemas.

9. **Is the architecture still compliant with Clean Architecture, DDD, and CQRS?**
   - **Answer**: **NO**. The system has drifted significantly. The Query Bus is unused. The UI bypasses the Command Bus and event-sourced repositories for Sales and Products, calling deprecated DTO repositories directly. Circular package dependencies violate dependency rules.
   - **Evidence & Confidence**: 100% Confidence. Imports audit and code traces.

10. **Is the backend stable enough that we can freeze it and begin the complete frontend rebuild?**
    - **Answer**: **NO**. The backend has critical runtime crashes in checkout, product creation, and sync replication, alongside massive architectural drift. Freezing now would build the frontend on top of a non-functional foundation.
    - **Evidence & Confidence**: 100% Confidence. Overall audit results.
