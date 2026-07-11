# 14. Sprint Roadmap & Migration Rules

This roadmap outlines the safest, incremental path from the V1 Monolith to the V2 Distributed Architecture. Each sprint is independently releasable. No big-bang rewrites are permitted.

## Migration Rules (The Tenets of Safety)
1. **Never move code and change behavior simultaneously.** Extract first. Rewrite later.
2. **One domain per sprint.** Do not attempt to migrate Inventory and Sales simultaneously.
3. **Never change API contracts before repositories.** The data layer must be stable before the network layer shifts.
4. **Always maintain backward compatibility.** Mobile apps update slowly; old API versions must remain active.
5. **Never migrate the database schema and the sync engine in the same sprint.**
6. **Zod First:** No route is migrated to Fastify until its Zod schema is written and tested against the legacy Express route.
7. **Write tests before extracting.** If `useCart.js` has no tests, write tests for it in V1 before moving it to `@app/sales` in V2.
8. **Feature flags protect incomplete work.** If `CheckoutService` is half-finished, it ships to production behind a LaunchDarkly toggle.

---

## Sprint Roadmap

### Sprint 1: The Monorepo Foundation & Validation
- **Goals:** Establish PNPM workspaces, Turborepo, and Universal Validation.
- **Deliverables:**
  - `turbo.json` and workspace routing configured.
  - `@app/validation` created. Zod schemas written for Products and Sales.
  - Express controllers updated to use `@app/validation` middleware.
- **Risk:** Low. No business logic or database changes.
- **Dependencies:** None.
- **Done Definition:** Mobile app functions normally; backend rejects bad payloads via Zod instead of failing internally.

### Sprint 2: Repository Abstraction (The Data Boundary)
- **Goals:** Abstract `pg` and `expo-sqlite` behind strict TypeScript interfaces.
- **Deliverables:**
  - `@app/repositories` created.
  - `PostgresProductRepository` and `SQLiteProductRepository` implemented.
  - Express `product.controller.js` and Mobile `productQueries.js` updated to use the new classes.
- **Risk:** Medium. Database calls are being re-routed through classes.
- **Dependencies:** Sprint 1.
- **Done Definition:** Product CRUD operates exactly as before, but via injected Repositories.

### Sprint 3: Inventory Domain Extraction (The Core)
- **Goals:** Extract pure business logic into `@app/inventory`.
- **Deliverables:**
  - `Product` and `StockMove` Entities created.
  - `InventoryService` created. Express controllers now call this service.
- **Risk:** High. Stock adjustment logic is moving.
- **Dependencies:** Sprint 2.
- **Done Definition:** Unit tests pass for `InventoryService`. Express API surface remains unchanged.

### Sprint 4: Sales Domain Extraction & Event Bus (The Money)
- **Goals:** Decouple Checkout from UI and separate Stock Deduction from Sales.
- **Deliverables:**
  - `@app/sales` created (`Sale`, `CheckoutService`).
  - `useCart.js` logic moved to `Sale` entity.
  - BullMQ (`@app/events`) introduced. `CheckoutService` publishes `SaleCompleted`.
  - Stock is deducted asynchronously via BullMQ worker.
- **Risk:** Extreme. If the event bus fails, stock will not deduct.
- **Dependencies:** Sprint 3.
- **Done Definition:** Mobile checkout works offline. Syncing pushes the sale, which triggers a BullMQ job that successfully adjusts stock.

### Sprint 5: The Sync Engine Upgrade (The Brains)
- **Goals:** Transition from "Last Write Wins" to Sequence/UUID based delta sync.
- **Deliverables:**
  - `@app/sync` created.
  - `businesses` table gets `sequence_number`.
  - API `GET /sync/pull` supports delta fetching.
  - Mobile app updated to use the new `SyncService`.
- **Risk:** Extreme. Offline data loss is possible if queued items are malformed.
- **Dependencies:** Sprint 4.
- **Done Definition:** Two mobile devices offline can create sales, come online, and merge flawlessly without overwriting each other.

### Sprint 6: The Fastify Swap (The Final Infrastructure)
- **Goals:** Retire Express.js.
- **Deliverables:**
  - `services/api` (Fastify) routes mapped to Application Services.
  - Deployed alongside Express (e.g., `/api/v2/`).
  - Mobile app feature flag toggled to hit `/api/v2/`.
- **Risk:** Medium. The heavy lifting was done in Sprints 1-4.
- **Dependencies:** Sprint 5.
- **Done Definition:** Express.js is deleted from the repository.
