# 16. Engineering Backlog

This backlog maps directly to the execution blueprint sprints, providing granular, actionable tickets for the engineering team.

## Sprint 1: The Monorepo Foundation & Validation

| Ticket | Description | Acceptance Criteria |
| :--- | :--- | :--- |
| **[INF-01]** | Scaffold PNPM Workspaces & Turborepo. | Root `package.json` contains `workspaces` array. `turbo.json` is configured. |
| **[VAL-01]** | Create `@app/validation` package. | Package initialized. Exporting `ProductSchema` and `SaleSchema` using Zod. |
| **[VAL-02]** | Integrate Zod with Fastify / Express. | Middleware exists that intercepts incoming payloads and validates against `@app/validation` before hitting controllers. |
| **[DB-01]** | Setup `@app/database`. | Drizzle ORM configured with schema mirroring current PostgreSQL tables exactly. |

## Sprint 2: Repository Abstraction (The Data Boundary)

| Ticket | Description | Acceptance Criteria |
| :--- | :--- | :--- |
| **[REPO-01]**| Define Repository Interfaces. | `ProductRepository`, `SaleRepository`, etc. defined in `@app/repositories`. |
| **[REPO-02]**| Implement Postgres Adapters. | `PostgresProductRepository` class implements interface using raw SQL (temporarily) or Drizzle. |
| **[REPO-03]**| Implement SQLite Adapters. | `SQLiteProductRepository` class implements interface using `expo-sqlite`. |
| **[MIG-01]** | Refactor Backend Controllers to use Repositories. | `backend/controllers/*.js` no longer import from `models/`. They instantiate and use Repo classes. |

## Sprint 3: Inventory Domain Extraction (The Core)

| Ticket | Description | Acceptance Criteria |
| :--- | :--- | :--- |
| **[INV-01]** | Create Product Entity. | Pure TS class `Product` inside `@app/inventory`. Has unit tests. |
| **[INV-02]** | Create StockMove Entity. | Pure TS class `StockMove` enforcing 'cannot go negative' rules. |
| **[INV-03]** | Create InventoryService. | Orchestrates `ProductRepository` and `StockMoveRepository`. |
| **[MIG-02]** | Decouple Stock Deduction from Sales. | Remove raw SQL stock update from `sale.model.js`. Ensure tests pass. |

## Sprint 4: Sales Domain Extraction & Event Bus (The Money)

| Ticket | Description | Acceptance Criteria |
| :--- | :--- | :--- |
| **[SAL-01]** | Create Sale and SaleItem Entities. | TS classes in `@app/sales` handle discount/tax math perfectly. |
| **[EVT-01]** | Setup `@app/events` (BullMQ). | Redis connection established. Publisher/Worker classes implemented. |
| **[SAL-02]** | Implement CheckoutService. | Calculates totals using `Sale` entity, saves via `SaleRepository`, publishes `SaleCompletedEvent`. |
| **[EVT-02]** | Implement Inventory Worker. | Listens to `SaleCompletedEvent` and calls `InventoryService.adjustStock()`. |

## Sprint 5: The Sync Engine Upgrade (The Brains)

| Ticket | Description | Acceptance Criteria |
| :--- | :--- | :--- |
| **[SYNC-01]**| Extract interface for Sync Engine. | Mobile app logic decoupled from `syncService.js` implementation. |
| **[DB-02]**  | Add sequence numbers to DB. | PostgreSQL triggers automatically increment `sequence_number` on mutations. |
| **[SYNC-02]**| Implement Delta Pull API. | `GET /sync/pull?since=x` returns exactly the changed records. |
| **[SYNC-03]**| Upgrade Client Sync Service. | `@app/sync` deployed to mobile. Resolves conflicts using Sequence Numbers. |

## Sprint 6: The Fastify Swap (The Final Infrastructure)

| Ticket | Description | Acceptance Criteria |
| :--- | :--- | :--- |
| **[API-01]** | Scaffold Fastify Server. | `services/api` initialized. Porting routes to fastify plugins. |
| **[API-02]** | Port Controllers to Handlers. | Fastify routes simply call `ApplicationServices`. |
| **[MIG-03]** | Canary Deployment. | Fastify deployed on `/api/v2`. Mobile feature-flag points 10% traffic to V2. |
| **[MIG-04]** | Retire Express. | Delete `/backend` directory entirely from repository. |
