# Software Architecture Specification (Version 2)
**The Inventory-First Operating System**

---

## 1. Architectural Principles
*These principles govern all engineering decisions.*

1. **UI Contains No Business Logic:** UI components only dispatch actions and render state.
2. **Repositories Own Persistence:** Only repositories interact with SQLite, IndexedDB, or PostgreSQL.
3. **Domains Own Business Rules:** Core domain models enforce invariants independently of application services.
4. **Offline First, Always:** Local databases are the primary source of truth during offline operation.
5. **Infrastructure Never Depends on UI:** The `core` logic must be portable across React Native and Web.
6. **Every Write is Auditable:** Operations must capture `actor_id`, `tenant_id`, and `timestamp`.
7. **Every API is Tenant Scoped:** No backend query executes without `WHERE tenant_id = ?`.
8. **Stateless Backend Servers:** Fastify instances hold no state; session data lives in Redis.
9. **Event-Driven Inventory:** Stock changes only happen via immutable `StockAdjusted` or `StockMoved` events.
10. **Loose Coupling via Events:** Cross-domain communication happens via Pub/Sub (BullMQ/Redis), not direct calls.
11. **Feature Flags over Feature Branches:** Unfinished code is merged behind toggles.
12. **Modular Monorepo:** Domains are physically isolated into separate packages.
13. **Dependency Rule:** Inner layers (Domain) never depend on outer layers (Infrastructure/UI).
14. **Validation at the Boundaries:** Zod schemas validate all incoming API payloads and sync actions.
15. **Optimistic UI Updates:** UI reacts immediately using local DB writes; sync happens asynchronously.
16. **Idempotent APIs:** Network retries must not result in duplicate sales or stock deductions.
17. **Deterministic Conflict Resolution:** Client UUIDs + Server Sequence Numbers determine sync winners.
18. **Shared Validation:** Frontend and Backend use the exact same Zod validation schemas.
19. **Secure by Default:** All routes require authentication unless explicitly marked public.
20. **Permissions over Roles:** Access checks evaluate granular permissions (`sale:create`), not roles (`Cashier`).
21. **No Circular Dependencies:** A package dependency graph must remain a Directed Acyclic Graph (DAG).
22. **Soft Deletes:** Core entities (Products, Sales, Users) are never hard-deleted.
23. **Graceful Degradation:** The UI must handle missing network or hardware gracefully.
24. **Thin Controllers:** Fastify routes only parse HTTP and delegate to Application Services.
25. **Rich Domain Models:** Entities encapsulate behavior, not just data (e.g., `Sale.applyDiscount()`).
26. **Automated Testing:** Business logic requires unit tests; critical flows require integration tests.
27. **API Versioning via Headers:** Changes to payloads are managed via explicit versioning.
28. **Configuration as Code:** Environment variables control infrastructure, not business logic.
29. **Observability:** Distributed tracing connects mobile actions to backend worker executions.
30. **Single Source of Truth (Sync):** The server resolves eventual consistency and broadcasts state.

---

## 2. Monorepo Strategy
*Powered by Turborepo or Nx, utilizing PNPM workspaces.*

### `apps/` (Consumers)
- `mobile/`: Expo React Native app (Android, iOS).
- `web/`: React Web dashboard for store managers and admins.
- `admin/`: Super Admin portal for platform owners.

### `services/` (Deployables)
- `api/`: Fastify REST API serving mobile and web.
- `workers/`: Background job processors (BullMQ) handling async tasks and sync merging.

### `packages/` (Shared Libraries)
**Business Domains:**
- `@app/inventory`: Product models, stock movement logic.
- `@app/sales`: Checkout, cart calculation, POS logic.
- `@app/crm`: Customer ledger, loyalty.
- `@app/procurement`: Purchase orders, supplier logic.
- `@app/finance`: Payments, expenses, taxes.

**Core Architecture:**
- `@app/sync`: Sync queue, conflict resolution, offline delta calculations.
- `@app/auth`: Session management, JWT verification, tenant resolution.
- `@app/permissions`: RBAC/ABAC engine.

**Infrastructure & Utilities:**
- `@app/database`: Drizzle ORM schemas and migrations for Postgres.
- `@app/local-db`: SQLite / IndexedDB schemas and wrapper.
- `@app/repositories`: Data access layer interfaces and implementations.
- `@app/events`: Event bus definitions, BullMQ wrappers.
- `@app/validation`: Zod schemas shared across layers.
- `@app/ui`: Shared design system, primitive React components.
- `@app/theme`: Tokens, colors, typography.

---

## 3. Bounded Contexts

### Inventory Context
- **Responsibilities:** Product catalog, stock tracking, locations, warehousing.
- **Public Interfaces:** `createProduct`, `adjustStock`, `transferStock`, `getProductAvailability`.
- **Repositories:** `ProductRepository`, `StockMoveRepository`, `LocationRepository`.
- **Events Published:** `ProductCreated`, `StockAdjusted`, `StockTransferred`.
- **Events Consumed:** `SaleCompleted` (to deduct stock), `PurchaseReceived` (to add stock).
- **Rules:** Stock cannot drop below zero natively unless explicitly permitted.

### Sales Context
- **Responsibilities:** Cart management, price calculation, POS sessions, checkout.
- **Public Interfaces:** `openSession`, `closeSession`, `processSale`, `refundSale`.
- **Repositories:** `SaleRepository`, `SessionRepository`.
- **Events Published:** `SaleCompleted`, `SaleRefunded`, `SessionClosed`.
- **Events Consumed:** `ProductUpdated` (for price caching).
- **Rules:** Sales are immutable once finalized.

### CRM Context
- **Responsibilities:** Customer profiles, credit ledger (Khata).
- **Public Interfaces:** `createCustomer`, `recordPayment`, `getLedger`.
- **Repositories:** `CustomerRepository`, `LedgerRepository`.
- **Events Published:** `CustomerCreated`, `PaymentReceived`.
- **Events Consumed:** `SaleCompleted` (to increase debt if credit sale).

---

## 4. Layered Architecture (Clean Architecture)

1. **Presentation (UI / Controllers):** React components or Fastify Route Handlers. Parses input, formats output.
2. **Application (Services):** Orchestrates use cases. Fetches entities, calls domain logic, saves entities, publishes events.
3. **Domain (Entities / Value Objects):** Pure business logic. No external dependencies. Defines `Product`, `Sale`, and rules like `calculateTax()`.
4. **Repositories (Interfaces):** Defines the contract for saving/loading domains.
5. **Infrastructure:** Implements repositories (Drizzle ORM for Postgres, Expo SQLite for Mobile). Handles external APIs, Redis, BullMQ.

---

## 5. Repository Architecture (Contracts)

```typescript
interface ProductRepository {
  findById(id: string, tenantId: string): Promise<Product | null>;
  save(product: Product, tenantId: string): Promise<void>;
  list(tenantId: string, filters: ProductFilters): Promise<Paginated<Product>>;
}

interface SaleRepository {
  saveTransaction(sale: Sale, items: SaleItem[], tenantId: string): Promise<void>;
  findBySession(sessionId: string, tenantId: string): Promise<Sale[]>;
}

interface StockMoveRepository {
  recordMove(move: StockMove, tenantId: string): Promise<void>;
  calculateCurrentStock(productId: string, locationId: string, tenantId: string): Promise<number>;
}

interface SyncQueueRepository {
  enqueue(action: SyncAction): Promise<void>;
  getPending(): Promise<SyncAction[]>;
  markCompleted(ids: string[]): Promise<void>;
}
```
*Note: Implementations are injected dynamically based on environment (Mobile = SQLite, API = PostgreSQL).*

---

## 6. Application Services

- **CheckoutService:** Orchestrates `SaleRepository` and Domain `Sale` entity to finalize transactions.
- **InventoryService:** Orchestrates `StockMoveRepository` for transfers and audits.
- **SessionService:** Manages opening, closing, and cash reconciliation of POS sessions.
- **SyncService:** Orchestrates the flushing of local queues to the cloud and pulling deltas.
- **PermissionService:** Resolves whether `User X` can perform `Action Y` on `Tenant Z`.
- **TaxService:** Applies localized tax rules during checkout.
- **SubscriptionService:** Validates module limits based on active SaaS plans.

---

## 7. Domain Services & Logic Ownership

- **Inside `Sale` Entity:** `calculateTotal()`, `applyDiscount()`, `lockPrices()`.
- **Inside `Product` Entity:** `validateBarcode()`, `checkLowStockThreshold()`.
- **Inside `StockMove` Entity:** `validateSufficientStock()` (Domain Service comparing move against current stock).
- **Inside `POSSession` Entity:** `calculateExpectedCash()`.

*Rule:* If logic requires formatting an HTTP response, it belongs in the Controller. If it requires saving to a DB, it belongs in Application Services. If it involves math or rules on business data, it belongs in the Domain.

---

## 8. Offline & Sync Architecture

- **Local DB:** SQLite on Mobile, IndexedDB on Web (via absurd-sql/rxdb).
- **Architecture:** `SyncQueueRepository` intercepts all mutating Application Service calls on the client.
- **Operation Queue:** Mutating actions are serialized as JSON payloads (e.g., `{ type: 'SALE_CREATE', payload: {...}, uuid: 'xxx' }`) and stored in a local `sync_queue` table.
- **Background Sync:** A worker polls the queue and POSTs batches to `/api/sync/push`.
- **Conflict Resolution:** Server acts as arbiter. Uses `Last-Write-Wins` (LWW) based on client timestamps for standard updates. For inventory, uses event-sourcing (summing deltas) to prevent collisions.
- **Delta Sync:** Server maintains a `sequence_number` (watermark) per tenant. Clients request `/api/sync/pull?since=1045` to get only changed records.
- **Optimistic Updates:** UI writes to local SQLite immediately. The UI re-renders based on local SQLite state. No waiting for network.
- **Retry Logic:** Exponential backoff for failed queue items. Un-syncable items (hard 400s) are moved to a dead-letter queue for manual intervention.

---

## 9. Event-Driven Architecture

**Infrastructure:** BullMQ backed by Redis for asynchronous processing on the backend. Local event emitters on the frontend.

| Event | Publisher | Consumer | Action Taken |
| :--- | :--- | :--- | :--- |
| `SaleCompleted` | CheckoutService | InventoryService | Create `StockMove` to deduct inventory. |
| `SaleCompleted` | CheckoutService | CRMService | Increase `Customer.totalDue` if credit sale. |
| `StockAdjusted` | InventoryService| NotificationService| Alert manager if stock drops below threshold. |
| `SessionClosed` | SessionService | FinanceService | Generate daily revenue journal entry. |
| `TenantCreated` | AdminService | SubscriptionService| Provision default 'Free' plan modules. |

---

## 10. Authentication & Identity

- **JWT:** Issued by Fastify API on successful login. Contains `userId`, `tenantId`, and `roles`. Short-lived (1 hour).
- **Refresh Tokens:** HttpOnly cookies used to fetch new JWTs securely.
- **Tenant Resolution:** Middleware extracts `X-Tenant-ID` from headers or JWT payload, injecting it into Fastify's `request.context`.
- **Permission Resolution:** Middleware checks `@app/permissions` before allowing route execution.
- **API Keys:** Issued for third-party integrations, functioning identically to JWTs but long-lived and scoped to specific modules.

---

## 11. Package Dependency Rules

To prevent spaghetti code, the monorepo strictly enforces:
1. `apps/*` can depend on `packages/*`.
2. `services/*` can depend on `packages/*`.
3. `packages/ui` cannot depend on ANY domain package.
4. `packages/sales` can depend on `packages/inventory` (Sales need to know about products).
5. `packages/inventory` CANNOT depend on `packages/sales` (Inventory doesn't care why stock moved).
6. Cross-domain circular dependencies are resolved via `packages/events`.
7. `packages/repositories` depends on `packages/database`, but Domains never depend on repositories.

---

## 12. Data Flow (Sequence Diagrams)

### Flow: Create Sale (Offline First)
```mermaid
sequenceDiagram
    participant UI as POS UI
    participant App as CheckoutService (Client)
    participant Repo as Local SQLite
    participant Sync as SyncService (Client)
    participant API as Fastify API
    participant DB as PostgreSQL
    participant Events as BullMQ

    UI->>App: processSale(cartItems)
    App->>App: Calculate totals, taxes
    App->>Repo: save(Sale)
    App->>Repo: enqueueSyncAction('SALE_CREATE')
    Repo-->>App: Success
    App-->>UI: Instantly Unblocks UI
    
    Note over Sync: Network connection restored
    Sync->>Repo: getPending()
    Sync->>API: POST /sync/push (batch)
    API->>DB: BEGIN Transaction
    API->>DB: INSERT sales, sale_items
    API->>Events: Publish 'SaleCompleted'
    API->>DB: COMMIT
    API-->>Sync: 200 OK
    Sync->>Repo: markCompleted()
    
    Note over Events: Async processing
    Events->>DB: Deduct Stock (InventoryWorker)
```

---

## 13. Frontend Architecture

- **Framework:** React Web (Vite) and React Native (Expo).
- **State Ownership:** 
  - Server State: TanStack Query (Web) / Local SQLite (Mobile).
  - UI State: Zustand (Cart management, Modals).
  - Form State: React Hook Form + Zod.
- **Shared UI:** `@app/ui` exports headless components (Radix/Tamagui) styled with a unified design system.
- **Feature Modules:** Pages are sliced by domain (e.g., `features/inventory`, `features/pos`). Each feature owns its components and hooks.

---

## 14. Backend Architecture

- **Framework:** Fastify for extreme throughput.
- **Database:** PostgreSQL (Primary), mapped via Drizzle ORM.
- **Caching:** Redis for session storage and rate limiting.
- **Workers:** BullMQ runs separate Node.js processes handling heavy tasks (e.g., PDF receipt generation, Excel exports, processing webhooks).
- **Routing:** API is strictly RESTful, versioned (`/api/v1/sales`), validating all I/O via Zod.

---

## 15. Repository Folder Structure

```text
/
├── apps/
│   ├── mobile/            # Expo React Native application
│   ├── web/               # React Vite dashboard application
│   └── admin/             # Platform super-admin application
├── services/
│   ├── api/               # Fastify backend server
│   └── workers/           # BullMQ background job processors
├── packages/
│   ├── inventory/         # Domain: Product, Stock, Categories
│   ├── sales/             # Domain: POS, Checkout, Sessions
│   ├── crm/               # Domain: Customers, Ledgers, Khata
│   ├── finance/           # Domain: Expenses, Taxes, Reports
│   ├── database/          # Drizzle ORM schemas & migrations
│   ├── local-db/          # SQLite schema & drivers for mobile
│   ├── repositories/      # Data access layer implementations
│   ├── auth/              # JWT, hashing, middleware logic
│   ├── sync/              # Offline delta calculation and conflict resolution
│   ├── events/            # Pub/Sub typings and BullMQ wrappers
│   ├── validation/        # Zod schemas (shared across full stack)
│   ├── ui/                # Shared UI component library
│   └── theme/             # Design tokens
├── package.json           # PNPM workspace root
└── turbo.json             # Turborepo build pipeline configuration
```

---

## 16. Architecture Decision Records (ADRs)

### ADR-001: Offline First Architecture
**Decision:** The mobile app will use a local SQLite database as the primary read/write store.
**Rationale:** Indian retail environments have spotty internet. Billing must never halt.
**Consequences:** Introduces complexity in sync conflict resolution and requires maintaining two database schemas (Postgres + SQLite).

### ADR-002: Inventory Uses Event-Driven Stock Moves
**Decision:** `Stock` is not a mutable column. It is a calculated sum of immutable `StockMove` records.
**Rationale:** Provides a perfect audit trail required for enterprise auditing and prevents race conditions during high-volume checkout.

### ADR-003: Monorepo with PNPM Workspaces
**Decision:** All apps, services, and shared packages live in one repository managed by PNPM and Turborepo.
**Rationale:** Enables shared Zod validation schemas across frontend and backend, ensuring API contracts are never broken silently.

### ADR-004: Zod for Universal Validation
**Decision:** Zod is used for all boundary validation (Forms, API Requests, Sync Payloads).
**Rationale:** TypeScript types are erased at runtime; Zod provides runtime safety that mirrors our types exactly.

### ADR-005: Drizzle ORM over Prisma/TypeORM
**Decision:** Drizzle ORM is chosen for PostgreSQL interactions.
**Rationale:** Edge-compatible, no heavy rust engines (unlike Prisma), and provides SQL-like syntax maximizing performance for complex reports.

### ADR-006: Tenant Scoping via Middleware
**Decision:** Multi-tenancy is implemented logically (one database, `tenant_id` column). Middleware injects this ID into the request context.
**Rationale:** Physical segregation (schema-per-tenant) is too expensive to scale for 100,000+ free-tier Kirana stores.

### ADR-007: BullMQ for Asynchronous Processing
**Decision:** All heavy lifting (Sync merging, email/SMS, reporting) is offloaded to Redis-backed BullMQ.
**Rationale:** Keeps Fastify API response times under 50ms for optimal perceived performance.

### ADR-008: Feature Flags for Module Entitlements
**Decision:** Access to domains (e.g., Procurement) is dictated by LaunchDarkly or a custom feature-flag service.
**Rationale:** Allows sales teams to instantly upgrade customers without deploying code or requiring app restarts.

### ADR-009: Strict Layered Architecture
**Decision:** UI -> Services -> Domains -> Repositories.
**Rationale:** Ensures core business logic (e.g., tax calculation) can be easily executed in a mobile worker thread or a backend API without rewriting code.

### ADR-010: Stateless React UI
**Decision:** React components only use hooks for data fetching (TanStack) or global state (Zustand). No business logic `if/else` checks reside in `.tsx` files.
**Rationale:** UI becomes trivially testable and highly reusable.
