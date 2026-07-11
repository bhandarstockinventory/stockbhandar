# 11. Backend Migration Plan

The backend transitions from a monolithic Express server with raw SQL to a Fastify API utilizing Drizzle ORM and strict Domain Services.

## 1. Current vs Target Architecture

| Component | Current | Target |
| :--- | :--- | :--- |
| **Framework** | Express.js | Fastify (Higher throughput, Zod integration). |
| **Routing** | Express Router. | Fastify Plugins. |
| **Controllers**| Huge. Contain validation, business logic, DB orchestration. | Extremely thin. Only parse HTTP and call Application Services. |
| **Database** | Raw PostgreSQL queries via `pg`. | Drizzle ORM via `@app/database`. |
| **Background** | None. Handled synchronously in requests. | BullMQ Workers in a separate process. |

## 2. Migration Order

### Sprint 1: Validation Boundary
- Introduce Zod schemas in `@app/validation`.
- Wrap existing Express routes with a Zod validation middleware.
- *Why:* Halts bad data from entering the legacy system immediately, stabilizing production.

### Sprint 2: Repository Extraction
- Create the `@app/repositories` interfaces.
- Wrap the existing raw SQL in `backend/models/*.js` into Classes that implement these interfaces.
- Update Express controllers to use the new Repository classes.
- *Why:* Decouples the controller from the database implementation.

### Sprint 3: Application Service Extraction
- Extract orchestration logic from Express controllers into Service classes (e.g., `CheckoutService`, `InventoryService`).
- *Why:* The controller should now only be 5-10 lines long.

### Sprint 4: The Fastify Swap
- Spin up a new Fastify server (`services/api`).
- Port the thin controllers over to Fastify route handlers.
- Both Express and Fastify servers can run in parallel (e.g., Fastify on `/api/v2/`).
- Update mobile app to point to `/api/v2/`.
- *Why:* Safest possible rollout. If V2 fails, revert Mobile app to point to V1.

### Sprint 5: Event Bus (BullMQ)
- Remove synchronous side-effects from Application Services.
- Introduce BullMQ. `CheckoutService` now publishes `SaleCompletedEvent`.
- Spin up `services/workers` to consume these events and update Inventory/Customers.
