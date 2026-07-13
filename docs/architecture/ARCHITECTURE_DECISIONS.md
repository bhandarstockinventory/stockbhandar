# Retail OS V2 Architecture Decision Records (ADRs)

This document consolidates the foundational architectural decisions (ADRs) governing the technology stack, persistence models, multi-tenancy, and presentation boundary logic.

---

## ADR-001: Offline-First Client Architecture
* **Status**: APPROVED
* **Context**: Indian retail counters (Kirana, grocery stores) experience unpredictable internet connectivity. Checkout operations cannot stall when network access drops.
* **Decision**: The client apps (mobile and web) will write directly to local storage (SQLite on mobile, IndexedDB on web) as the primary Unit of Work. Synchronizations occur asynchronously in the background.
* **Consequences**:
  - Requires maintaining identical local and remote entity schemas.
  - Requires a local transaction outbox (`sync_queue`) to track offline mutations.
  - Requires handling watermark tracking and conflict resolution.

---

## ADR-002: Event-Driven Stock Move Ledger
* **Status**: APPROVED
* **Context**: Inventory counts are susceptible to concurrency drift and physical theft. Traditional CRUD database resets are difficult to audit.
* **Decision**: Stock levels are computed as a sum of immutable `StockMove` records. To update stock, the system inserts a move record. Direct updates of product stock columns are blocked.
* **Consequences**:
  - High performance: Querying counts requires a denormalized projection (`product_stock_levels`).
  - Immutable audit trail: All stock movements can be fully audited from inception.

---

## ADR-003: Monorepo PNPM Workspaces
* **Status**: APPROVED
* **Context**: Code sharing between React Web, React Native Mobile, Fastify API, and BullMQ background workers is critical to avoid API contract breakage.
* **Decision**: Consolidate all packages and deployment targets into a single repository managed via PNPM Workspaces and Turborepo.
* **Consequences**:
  - Sharing of validation libraries, domain entities, and type structures across clients and servers is direct and type-safe.

---

## ADR-004: Universal Zod Boundary Validation
* **Status**: APPROVED
* **Context**: Input errors must be stopped at the system boundaries (Forms, API routes, Sync inputs) before reaching domain aggregates.
* **Decision**: Every command, query, and API payload is validated at runtime using shared Zod schemas.
* **Consequences**:
  - Guarantees runtime type safety that matches compilation-time TypeScript interfaces.

---

## ADR-005: Drizzle ORM over Prisma/TypeORM
* **Status**: APPROVED
* **Context**: Heavy runtime engines (like Prisma) slow down cloud API execution and are incompatible with edge worker deployments.
* **Decision**: PostgreSQL queries will be written using Drizzle ORM.
* **Consequences**:
  - Pure SQL-like syntax, edge support, minimal runtime overhead, and optimal performance for complex accounting aggregations.

---

## ADR-006: Tenant Logical Scoping via Middleware
* **Status**: APPROVED
* **Context**: Retail OS V2 hosts over $100,000$ active stores. Allocating a physical Postgres database per store is cost-prohibitive.
* **Decision**: Multi-tenancy is logical. All data shares a database, isolated via a mandatory `tenant_id` column. API middleware parses this ID from JWT tokens and injects it into context.
* **Consequences**:
  - Cost-efficient scaling.
  - Requires developers to strictly append tenant filters to all queries (enforced via database scoping rules).

---

## ADR-007: BullMQ for Asynchronous Background Processing
* **Status**: APPROVED
* **Context**: Heavy operations (generating PDFs, printing receipts, updating projections) slow down Fastify HTTP routes.
* **Decision**: Offload cross-context actions and background processing to BullMQ backed by Redis.
* **Consequences**:
  - API response times stay below 50ms.
  - Requires maintaining Redis clusters and background worker nodes.

---

## ADR-008: Feature Flags for SaaS Entitlements
* **Status**: APPROVED
* **Context**: The sales team must be able to instantly upgrade store tiers or enable modules (like Indian GST calculations) without code redeployment.
* **Decision**: Active functional modules are controlled by feature flags checked at runtime by both frontend and backend routers.
* **Consequences**:
  - Decoupled commercial plans from code logic.

---

## ADR-009: Strict Clean Layered Architecture
* **Status**: APPROVED
* **Context**: Business domains must stay decoupled from database drivers, frameworks, and device architectures.
* **Decision**: Enforce Clean Architecture structures: `UI -> Services -> Domain -> Repositories -> DB`. Outward dependencies are forbidden.
* **Consequences**:
  - Business rules are highly portable and easily tested without mocking external services.

---

## ADR-010: Stateless React UI Hooks
* **Status**: APPROVED
* **Context**: Bloated components containing inline logic make the frontend unstable and difficult to test.
* **Decision**: UI components are restricted to presentation. State, queries, and mutations are handled by headless custom hooks (Zustand/TanStack).
* **Consequences**:
  - High component reusability and fast visual testing.
