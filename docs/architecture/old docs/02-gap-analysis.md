# 02. Gap Analysis & Architecture Violations

This document highlights the deltas between the current repository and the target V2 Software Architecture Specification, specifically identifying critical architectural violations.

## 1. Module Gap Analysis

| Module | Current Architecture | Target Architecture | Gap | Difficulty | Migration Risk |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend UI** | Monolithic `src/features`, tight coupling to SQLite via hooks. | `@app/ui` components separated from domain packages. | High. UI must be decoupled from data fetching. | Hard | High |
| **Backend API** | Express monolithic routing and controllers. | Fastify with Application Services & Domain boundaries. | High. Controllers are too thick. | Medium | High |
| **Business Logic** | Spread across `useCart.js`, `sale.model.js`, and `syncService.js`. | Encapsulated inside Domain Entities (`@app/sales`, `@app/inventory`). | Extreme. No pure domain layer exists today. | Hard | High |
| **Database Access**| Raw `pg` queries in models, raw `expo-sqlite` queries in hooks. | Drizzle ORM and abstracted Repositories (`@app/repositories`). | High. Repositories must be abstracted before migration. | Medium | Medium |
| **Event System** | Implicit logic inside monolithic controllers (e.g., Sale creates Inventory Log sequentially). | BullMQ Pub/Sub for cross-domain side effects. | High. Completely missing. | Medium | Low |

## 2. Detected Architectural Violations

### Critical Violations
1. **Business Logic in UI Hooks (`useCart.js`):** The calculation of taxes, discounts, and totals happens directly inside a React hook, violating "UI contains no business logic."
2. **Business Logic in SQL (`sale.model.js`):** Stock deduction happens inside a raw PostgreSQL transaction rather than being orchestrated by a Domain Service via an event.
3. **Missing Domain Layer:** There are no pure JavaScript/TypeScript classes representing a `Sale` or `Product` that can be tested independently of a database connection.
4. **Cross-Domain Coupling (`sale.model.js`):** The sales model directly modifies `customers` (total_due) and `products` (stock), violating domain boundaries.

### High Violations
1. **Repositories Bypassed:** UI components directly import and execute `db/saleQueries.js` rather than relying on a dependency-injected Repository interface.
2. **God Services (`syncService.js`):** The sync service handles HTTP polling, local database updates, queue management, and business logic for conflict resolution simultaneously.
3. **Large God Components (`BillingScreen.js`):** The billing screen handles cart state, barcode scanning, layout mapping, modal toggling, and database execution.

### Medium Violations
1. **Shared Mutable State:** Zustand stores (`useCartStore`) might be mutating deeply nested objects in ways that make history tracking difficult.
2. **Tenant Scoping:** The `business_id` is manually appended to every SQL query string, risking accidental data leakage if an engineer forgets to add the clause. Target architecture requires automated middleware scoping.
