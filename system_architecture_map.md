# Custom POS: System Architecture Map

## 1. Executive Summary
The repository contains a custom Point-of-Sale (POS) and inventory management system designed for the Indian retail market. It follows an "offline-first" architecture using a React Native mobile application and a Node.js (Express) backend with PostgreSQL. The system uses local SQLite on mobile for high-speed offline operations (billing, adding products) and syncs with the cloud backend asynchronously. The primary goal of the system is extreme speed and simplicity, specifically tailored to handle barcode-heavy workflows efficiently.

## 2. Repository Map
- `backend/`: Node.js Express server acting as the central cloud sync and API server.
  - `config/`: Contains database connection setup (`db.js`).
  - `controllers/`: Handles HTTP request/response logic for all entities (products, sales, users, sync, etc.).
  - `db/`: Database related scripts (though mostly handled in `server.js` and migrations).
  - `middleware/`: Contains authentication middleware (`auth.js`).
  - `models/`: Database query layers encapsulating Postgres queries.
  - `routes/`: Express route definitions grouping endpoints by entity.
  - `server.js`: The backend entry point. Initializes Express, middleware, routes, and runs schema migrations on startup.
- `mobile/`: React Native (Expo) application serving as the POS client.
  - `src/api/`: Axios client configuration and network calls (`client.js`).
  - `src/components/`: Reusable, generic UI components (legacy or shared).
  - `src/context/`: React Context providers (`ThemeContext.js`, `AuthContext.js`).
  - `src/db/`: Local SQLite configuration, schema, and local data access layers (queries).
  - `src/features/`: Feature-sliced design components grouping logic by domain (pos, inventory, invoicing, procurement, etc.).
  - `src/hooks/`: Shared React hooks.
  - `src/navigation/`: App routing configuration (`AppNavigator.js`).
  - `src/screens/`: Top-level screen components.
  - `src/services/`: Background services (e.g., `syncService.js`, `receiptService.js`).
  - `src/shared/`: Shared utilities, UI components, and Zustand stores.
  - `App.js`: Mobile entry point. Bootstraps the local database, sync triggers, fonts, and authentication.

**Startup Flow:**
- **Backend:** `node server.js` starts the Express server on port 3000, connects to PostgreSQL, runs DDL scripts to ensure tables exist, and mounts API routes.
- **Mobile:** Expo starts the Metro bundler. `App.js` runs `initDB()` to prepare the SQLite schema, triggers `setupSyncTriggers()`, loads fonts, and renders `AppNavigator`.

## 3. Module Catalogue
| Module | Purpose | Main Files | Dependencies |
|---|---|---|---|
| **POS (Billing)** | Handles the core checkout process, barcode scanning, cart management, and payment collection. | `BillingScreen.js`, `useCart.js`, `CartItem.js`, `saleQueries.js` | Inventory, Customers, DB |
| **Inventory** | Product management, stock logs, creation, and categorization. | `InventoryScreen.js`, `AddProductScreen.js`, `ProductSettingsScreen.js` | DB, Sync Service |
| **Procurement** | Purchase Orders and Supplier management. | `SupplierListScreen.js`, `PurchaseOrderListScreen.js` | Inventory |
| **Invoicing** | GST Invoicing and settings. | `InvoiceListScreen.js`, `InvoiceSettingsScreen.js` | POS, Customers |
| **CRM** | Customer ledger and details management. | `CustomersScreen.js` | POS, Invoicing |
| **Sync** | Background synchronization engine managing offline-to-online data flow. | `syncService.js`, `sync.controller.js` | Local DB, Backend DB |

## 4. Feature Catalogue
- **Offline Billing:** Users can create sales, add items via scanner or search, and checkout without an internet connection. State managed by `useCartStore` and persisted in SQLite `sales` / `sale_items`.
- **Product Management:** Add/edit products, manage stock levels, variants (units, fractions), barcodes, and categorization. Uses `products` SQLite table locally.
- **Customer Ledger:** Track customer balances, contact details, and link to sales.
- **Register/Session Management:** Open/close cash register, track expected cash vs actual cash, cash in/out operations.
- **Background Sync:** Pushes offline actions (queued in `sync_queue` table) to the Node.js backend when online.
- **Role-Based Access:** Super Admin vs standard users, managed via DB `roles` and multi-tenant `business_id` logic.

## 5. Route Catalogue (Mobile Navigation)
*Defined in `mobile/src/navigation/AppNavigator.js`*

**Main Tabs (`MainTabs`):**
- **POS Tab:** `SessionScreen` -> `BillingScreen`
- **Products Tab:** `ProductsScreen` -> `AddProductScreen` -> `ProductSettingsScreen`
- **Dashboard Tab:** `DashboardScreen` -> `RecentOrdersScreen` -> `SalesOrderDetailScreen`
- **More Tab:** Hub connecting to Invoices, Suppliers, POs, Analytics, Expenses, Team, Export, Returns, and Settings.

**Global Flow:**
Auth Check (Zustand `useAuthStore`) -> `LoginScreen` / `RegisterScreen` (if not logged in) -> `MainTabs` (if standard user) or `SuperAdminScreen` (if super admin).

## 6. Component Catalogue
- **Layout:** `KeyboardAvoidingView`, custom wrappers in `shared/ui`.
- **UI Primitives:** `Numpad.js`, `FloatingCartBar.js`, generic inputs in `shared/ui`.
- **Business Components:** `ProductTile.js`, `CartItem.js`, `PaymentMethodSelector.js`, `CartSummary.js`.
- **Feature Components:** `BillingScreen.js`, `CustomerModal.js`, `ClosingRegisterView.js`.

*Observation:* Large components exist (e.g., `BillingScreen.js` is ~900 lines) which orchestrates multiple modals, hooks, and UI panes for both mobile and tablet breakpoints.

## 7. Data Flow Mapping (Sale Creation)
```text
User Action (Tap "Cash" in BillingScreen)
       ↓
UI (BillingScreen.js / handleCheckout)
       ↓
Hook (useCart computes grandTotal and items)
       ↓
Database Query (createSale in mobile/src/db/saleQueries.js)
       ↓
Local SQLite (Inserts into 'sales' and 'sale_items')
       ↓
Service (enqueueAction('create_sale') in syncService.js)
       ↓
Local SQLite (Inserts into 'sync_queue')
       ↓
UI Rendering (State clears, success screen shows, UI unblocked instantly)
       ↓
Background Sync (When online, syncService pushes 'create_sale' payload)
       ↓
API (POST /api/sync/batch)
       ↓
Backend Controller (sync.controller.js)
       ↓
Backend Database (PostgreSQL 'sales', 'sale_items' inserted inside a TRANSACTION)
       ↓
Response (200 OK -> syncService marks queue item as 'synced')
```

## 8. State Management
- **Zustand:** Used for high-frequency, complex state that requires fine-grained reactivity.
  - `useAuthStore.js`: Holds JWT tokens, user role, and session hydration.
  - `useCartStore.js`: Manages POS cart items, quantities, discounts, preventing full-app re-renders when cart updates.
- **Context:** Used for global themes.
  - `ThemeContext.js`: Dark/Light mode management.
- **React Local State (`useState`):** Used extensively in Screens for UI toggles (modals, input values, checkout steps).
- **SQLite (Offline):** Acts as the true source of state for business entities (products, cart drafts, sales).

## 9. Backend Mapping
- **Controllers:** House the request validation, calling models, and responding with JSON. 
- **Models:** Thin wrappers around `pg` pool queries. Heavy use of raw SQL (`SELECT`, `INSERT`, `UPDATE`).
- **Middleware:** `auth.js` verifies JWT tokens and injects user info into requests.
- **Routing:** Express router maps endpoints to controllers (e.g., `/api/products` -> `product.routes.js`).

## 10. Database Catalogue (Backend PostgreSQL)
- **`businesses`**: Core multi-tenancy table. Contains GSTIN, plan, config.
- **`users`**: Authentication, roles, linked to `businesses`.
- **`products`**: Inventory items. Includes `stock`, `barcode`, `mrp`, `status`, `unit`.
- **`sales` / `sale_items`**: Transaction records.
- **`pos_sessions`**: Cash register tracking.
- **`customers` / `suppliers`**: CRM and Procurement entities.
- **`purchase_orders` / `purchase_order_items`**: Supplier orders.
- **`invoices` / `invoice_items`**: GST Invoices.
- **`sync_queue` (Mobile SQLite only)**: Manages offline payload retries.

*Relationships:* Almost all entities link back to `business_id` (Foreign Key) to isolate tenant data.

## 11. API Catalogue (Key Endpoints)
- `POST /api/auth/login`: Authenticates user, returns JWT.
- `GET /api/products`: Fetches paginated product catalog.
- `POST /api/sales`: (Legacy/Direct) creates a sale online.
- `POST /api/sync/batch`: (Core) Receives a batch of local SQLite actions (create_sale, create_product) from mobile and replays them on PostgreSQL.
- `GET /api/sync/pull`: Provides changes to the mobile app based on a timestamp cursor.

## 12. Business Logic Mapping
- **Offline-First Logic:** Resides primarily in `mobile/src/db` (Local SQLite queries) and `syncService.js` (Queue management).
- **Cart Calculation:** Resides in `useCart.js` hook (calculating taxes, net totals, discounts).
- **Backend Constraints:** Enforced directly in PostgreSQL (Foreign Keys, defaults) and controllers (mapping sync payloads to DB transactions).

## 13. Cross-Cutting Systems
- **Authentication:** JWT-based. Mobile stores token in `AsyncStorage` and Zustand.
- **Multi-Tenancy:** Hard-coded `business_id` logic in every database query.
- **Offline-Sync:** Custom queue-based sync engine pushing payloads and pulling updates.
- **Hardware Integration:** Barcode scanner logic relies on rapid keyboard input capturing (`useHardwareScanner` state in POS).

## 14. Dependency Graphs & Technical Inventory
**Stack:**
- **Frontend:** React Native 0.81, Expo 54, `@shopify/flash-list` (for 60FPS lists), `zustand`, `@gorhom/bottom-sheet`, `expo-sqlite`.
- **Backend:** Node.js 18+, Express, PostgreSQL (`pg`), `zod` (validation - as per plan), `bcrypt`, `jsonwebtoken`.

## 15. Unknowns (Questions the Repository Cannot Answer)
- **Sync Conflict Resolution:** If a product is updated locally by two offline devices, how does the backend resolve the collision? The codebase indicates a simple "last write wins" or no protection against overwrites.
- **Hardware Peripherals:** Which exact ESC/POS bluetooth thermal printers are supported?
- **Cloud Infrastructure:** How is the backend hosted? (e.g., AWS, Vercel, Railway?) There are no IaC or Dockerfiles present to confirm.
- **Zod Implementations:** The `implementation_strategy.md` mentions `zod` for backend validation, but it's unclear if this has been fully implemented across all 21 controllers.
- **CI/CD Pipeline:** No `.github/workflows` or similar config files exist to define how deployments occur.
