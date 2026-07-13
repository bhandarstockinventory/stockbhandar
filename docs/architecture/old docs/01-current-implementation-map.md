# 01. Current Implementation Map

This document maps the existing state of the repository to serve as the baseline for the V2 Migration.

## 1. Feature Map

| Feature | Current Files | State Management | DB Access | API Access | Sync Logic |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POS (Billing)** | `mobile/src/features/pos/BillingScreen.js`, `mobile/src/features/pos/hooks/useCart.js`, `backend/controllers/sale.controller.js` | Zustand (`useCartStore`), React `useState` | `mobile/src/db/saleQueries.js`, `backend/models/sale.model.js` | Direct API calls for online fallbacks | Uses `syncService.enqueueAction('create_sale')` |
| **Inventory** | `mobile/src/features/inventory/InventoryScreen.js`, `backend/controllers/inventory.controller.js`, `product.controller.js` | React `useState` | `mobile/src/db/productQueries.js`, `backend/models/product.model.js`, `inventory.model.js` | `GET /api/products` | Async pull via `syncService.js` |
| **Customers** | `mobile/src/features/crm/CustomersScreen.js`, `backend/controllers/customer.controller.js` | React `useState` | `mobile/src/db/customerQueries.js`, `backend/models/customer.model.js` | `GET /api/customers` | Queue-based push for new customers |
| **Session Tracking** | `mobile/src/features/pos/SessionScreen.js`, `backend/controllers/session.controller.js` | React `useState` | None (Online only currently) | `POST /api/sessions/open` | N/A (Session management requires internet) |
| **Offline Engine** | `mobile/src/services/syncService.js`, `backend/controllers/sync.controller.js` | SQLite (`sync_queue`) | `mobile/src/db/database.js` (`sync_queue` table) | `POST /api/sync/batch`, `GET /api/sync/pull` | Core handler of all background activity |
| **Dashboard** | `mobile/src/features/dashboard/DashboardScreen.js`, `backend/controllers/dashboard.controller.js` | React `useState` | `mobile/src/db/dashboardQueries.js`, `backend/models/dashboard.model.js` | `GET /api/dashboard` | N/A (Read-only) |

## 2. Business Logic Locations
- **Cart/Tax Math:** Hardcoded inside `mobile/src/features/pos/hooks/useCart.js`.
- **Stock Calculations:** Embedded inside `backend/models/sale.model.js` (decrements stock during sale).
- **Stock Movement Rules:** Implemented in `backend/models/inventory.model.js` (`createMove`).
- **Plan Limits:** Hardcoded inside `backend/models/subscription.model.js`.

## 3. Current Owners (Inferred)
- **Frontend Code:** Tightly coupled by feature (`src/features/*`), owning its own UI, queries, and logic.
- **Backend Code:** Monolithic Express server. `controllers/` acts as the primary owner for all orchestrations.
- **Database Logic:** Spread across backend `models/` (raw SQL) and mobile `src/db/` (raw SQL).

## 4. Current Authentication Flow
1. User submits phone/password to `mobile/src/features/auth/LoginScreen.js`.
2. Calls `POST /api/auth/login` (`backend/controllers/auth.controller.js`).
3. Backend verifies bcrypt hash in `users` table.
4. Returns JWT containing `id`, `businessId`, `role`.
5. Mobile stores JWT in `AsyncStorage` and hydrates `useAuthStore` (Zustand).
6. Subsequent requests append `Authorization: Bearer <token>`. Backend `auth.js` middleware parses it.
