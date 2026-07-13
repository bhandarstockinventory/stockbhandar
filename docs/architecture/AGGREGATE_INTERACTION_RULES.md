# Aggregate Interaction Rules

This document establishes the interaction constraints between aggregates in Retail OS V2. These rules are enforced to preserve domain boundaries, support transaction isolation, and maintain data consistency across distributed or offline-first clients.

---

## 1. Core Communication Policies

### Rule 1: No Direct References
An aggregate instance must never hold a direct reference to another aggregate instance. It may reference other aggregates **only by their ID (UUID)**.
* **Allowed**: `class Sale { customerId: CustomerId }`
* **Forbidden**: `class Sale { customer: Customer }`

### Rule 2: No Direct Invocations
An aggregate must never call method routines on another aggregate.
* **Forbidden**: `SaleAggregate.applyDiscount(CustomerAggregate.getLoyaltyTier())`
* **Allowed**: The Application Service retrieves both aggregates, reads data, and coordinates their interactions.

### Rule 3: Event-Driven Reconciliation
Cross-aggregate changes must execute asynchronously using domain events published via the transactional Outbox:
```text
Sale (Aggregate)
   │
   ▼ (emits)
SaleCompleted (Domain Event)
   │
   ▼ (persisted to)
Outbox (Table)
   │
   ├─► Inventory Subscriber ──► Adjusts Stock Levels
   ├─► Accounting Subscriber ─► Generates balanced Journal Entries
   ├─► CRM Subscriber ────────► Updates Loyalty Points & Credit Ledgers
   └─► Analytics Subscriber ──► Updates Sales & Dashboard Projections
```

---

## 2. Transaction Boundaries & Scopes

* **Single Transaction Rule**: A single database transaction must only modify **one aggregate instance**.
* **Event-Sourced Summation**: Updates to related aggregates (such as stock adjustments or accounting allocations) must run in separate, downstream transactions triggered by event consumers. This ensures that a failure in the accounting posting does not block or roll back the POS checkout.

---

## 3. Invariant & Concurrency Ownership

* **Invariant Ownership**: An aggregate is the sole boundary responsible for enforcing its internal business rules. For example, the `Customer` aggregate is responsible for verifying that a credit sale does not exceed the customer's outstanding balance limits.
* **Version Locking**: Every aggregate table contains a `version` column. When persisting changes, repositories must execute optimistic concurrency checks:
  ```sql
  UPDATE sales 
  SET total = $1, version = version + 1 
  WHERE id = $2 AND version = $3;
  ```
  If zero rows are updated, the transaction must fail with an `OptimisticConcurrencyException`, forcing the client to rehydrate the aggregate and retry.
