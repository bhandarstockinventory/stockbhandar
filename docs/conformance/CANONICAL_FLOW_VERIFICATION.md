# Retail OS V2 Canonical Flow Verification

This document verifies compliance of the core workflows against the 13 Clean Architecture layers defined in `CANONICAL_FLOWS.md`.

---

## 1. Flow Verification Ledger

### A. Sales POS Checkout Flow
* **Verification Status**: FAIL
* **Details**:
  1. **UI View**: PASS (Vite/Expo UI captures cart basket).
  2. **Command**: PASS (Command object created).
  3. **CommandBus**: BYPASSED (The web app imports the repository instance and runs queries directly, bypassing the bus).
  4. **Handler**: BYPASSED (No Command Handler executed on the client).
  5. **Aggregate**: PASS (The sales package has a valid `Sale` aggregate root, but it is not utilized in the active web app billing screen).
  6. **Repository**: BYPASSED (The web app calls a custom `ProductRepository` from `@app/sync` instead of the core `PgSaleRepository`).
  7. **UnitOfWork**: BYPASSED (Local storage commits do not wrap outbox updates transactionally).
  8. **Outbox**: BYPASSED (No outbox entries generated on checkout).
  9. **EventBus**: BYPASSED (Events are emitted via `mitt` for UI cache refreshes, bypassing persistent BullMQ queues).
  10. **Projection**: BYPASSED (Calculations and totals updates are evaluated directly in the React hooks/UI).
  11. **Query**: BYPASSED (Read queries do not target denormalized projections).
  12. **UI Update**: PASS (UI updates React state).
  13. **Sync**: FAIL (Sync queue push matches the mock replication engine rather than actual sync protocol endpoints).

---

### B. Inventory Stock Ingestion (GRN)
* **Verification Status**: FAIL
* **Details**:
  1. **UI View**: PASS.
  2. **Command**: NOT IMPLEMENTED.
  3. **CommandBus**: NOT IMPLEMENTED.
  4. **Handler**: PASS (The inventory package has `ReceiveStock` use case, but it is not linked to command routing).
  5. **Aggregate**: PASS (`StockMovement` domain entity tracks states).
  6. **Repository**: FAIL (PgInventoryRepository performs integer database conversions, crashing on UUID matches).
  7. **UnitOfWork**: BYPASSED (Events are not stored in an atomic outbox transaction block).
  8. **Outbox**: NOT IMPLEMENTED.
  9. **EventBus**: PASS (Publishes events to an in-memory event bus).
  10. **Projection**: BYPASSED (Read updates bypass the query bus).
  11. **Query**: NOT IMPLEMENTED.
  12. **UI Update**: PASS.
  13. **Sync**: NOT IMPLEMENTED (Procurement sync paths are not implemented on client or server).

---

### C. Customer Credit Payment (Khata)
* **Verification Status**: NOT IMPLEMENTED
* **Details**:
  - **Command / CommandBus / Handler / Outbox / Projections**: NOT IMPLEMENTED.
  - Client and Server code contain basic schemas for `customer_ledger` but lack use cases or command handlers to post payments.

---

### D. Indian GST Compliance & Accounting
* **Verification Status**: NOT IMPLEMENTED
* **Details**:
  - Calculations, tax split allocations, and ledger postings are completely absent from command handlers and repositories. 
  - The UI uses hardcoded percentage values for tax calculations, violating the UI Contract.
