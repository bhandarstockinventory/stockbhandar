# Architecture Dependency Rules

This document establishes the permanent import and dependency rules between packages and bounded contexts in the Retail OS V2 monorepo. Conformance is verified automatically during builds.

---

## 1. Context Dependency Flow

The package dependency tree is strictly uni-directional, flowing from infrastructure and shared layers up to presentation. Circular references are blocked.

```text
               [ Presentation (Apps) ]
                          │
                          ▼
            [ Analytics / Reports (P12) ]
                          │
                          ▼
               [ Import / Export (P13) ]
                          │
                          ▼
                 [ Accounting (P11) ]
                          │
                          ▼
                    [ POS (P10) ]
                          │
                          ▼
                 [ Printing (P09) ]
                          │
                          ▼
                   [ CRM (P08) ]
                          │
                          ▼
               [ Procurement (P07) ]
                          │
                          ▼
                 [ Inventory (P06) ]
                          │
                          ▼
                  [ Catalog (P05) ]
                          │
                          ▼
               [ SaaS Platform (P04) ]
                          │
                          ▼
                  [ Identity (P03) ]
                          │
                          ▼
             [ Platform Services (P02C) ]
                          │
                          ▼
         [ Core Infrastructure (P02B/P02D) ]
                          │
                          ▼
                [ Shared Kernel (P02A) ]
```

---

## 2. Permitted and Forbidden Imports

### A. Bounded Context Isolation Rules

#### 1. Sales Context (`packages/sales`)
* **Permitted**: `@app/shared`, `@app/platform`, `@app/identity`, `@app/catalog`, `@app/inventory`.
* **Forbidden**:
  - `@app/accounting`: POS checkout logic must never import accounts, ledgers, or tax split classes.
  - `@app/procurement`: POS must never reference supplier or purchase order entities.
  - **No Repository Bypasses**: Sales must never import `PgExpenseRepository` or `PgLedgerRepository`. It must only save `Sale` aggregates using `PgSaleRepository` and publish events.

#### 2. Inventory Context (`packages/inventory`)
* **Permitted**: `@app/shared`, `@app/platform`, `@app/catalog`.
* **Forbidden**:
  - `@app/crm`: Inventory stock, levels, godowns, and transfers must never know about customer loyalty points, credits, or Khata accounts.
  - `@app/sales`: Inventory must never reference active sale transactions.
  - **No Repository Bypasses**: Inventory must never write to sales tables or update price lists directly.

#### 3. Accounting Context (`packages/accounting`)
* **Permitted**: `@app/shared`, `@app/platform`.
* **Forbidden**:
  - `@app/sales` or `@app/procurement`: Accounting must never import active checkout UI models or PO use cases.
  - **Domain Decoupling**: Accounting never participates in active POS checkouts. It runs asynchronously, subscribing to `SaleCompleted` or `GRNCompleted` outbox events, and posting to ledgers using decoupled transaction listeners.

---

## 3. Layer Separation Policy

Each bounded context is internally structured into three layers. Imports are allowed only in a downward direction:

```text
Domain (Core Rules) ◄── Application (Use Cases) ◄── Infrastructure (Adapters/HTTP/DB)
```

1. **Domain Layer**:
   - Must be pure typescript.
   - **FORBIDDEN**: Importing from Application, Infrastructure, or any external framework (e.g. Drizzle, Dexie, Express, Fastify, React).
2. **Application Layer**:
   - Implements Use Cases, Command Handlers, and Query Handlers.
   - **FORBIDDEN**: Importing from Infrastructure adapters. Access to databases or file stores must occur strictly through Domain-defined repository interfaces.
3. **Infrastructure Layer**:
   - Implements repositories, controllers, HTTP routes, and background jobs.
   - Permitted to import from Domain and Application layers.
