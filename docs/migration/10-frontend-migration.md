# 10. Frontend Migration Plan

The frontend must transition from a monolithic Expo React Native app to a decoupled architecture utilizing shared UI libraries, ready for a Web Dashboard expansion.

## 1. Current vs Target Architecture

| Component | Current | Target |
| :--- | :--- | :--- |
| **UI Components** | Mixed with business logic in `mobile/src/features/*`. | Pure headless components in `@app/ui`. |
| **Data Fetching** | Raw SQL queries inside `useEffect` or button clicks. | `Repositories` injected into Application Services. |
| **State** | Zustand stores for everything (`useCartStore`). | TanStack Query for server state; Zustand strictly for transient UI state. |
| **Routing** | Expo React Navigation. | Expo Router (File-based) + Next.js (Web). |

## 2. Extraction Plan

### Phase 1: Establish `@app/ui`
- Move generic components (e.g., `Numpad`, `Button`, `TextField`) out of `mobile/src/components` into the `@app/ui` workspace package.
- Standardize the design tokens in `@app/theme`.
- **Risk:** Low. Purely cosmetic extraction.

### Phase 2: Decouple Business Logic from Screens
- **Target:** `BillingScreen.js` (The largest God Component).
- **Action:** Move the `useCart` math into `@app/sales/domain/Sale`.
- **Action:** Move the database `createSale` call into `@app/sales/services/CheckoutService`.
- **Result:** `BillingScreen.js` simply calls `CheckoutService.process(cartItems)`.

### Phase 3: Repository Pattern Injection
- Replace all direct `import { executeSql } from 'database.js'` calls.
- Instantiate repositories at the root and pass them via React Context or a DI container.
- *Why:* When the React Web Dashboard is built, we inject `IndexedDBRepositories` instead of `SQLiteRepositories` without altering the components.

### Phase 4: TanStack Query (Future)
- Transition read-heavy screens (like Inventory lists or Dashboards) from local `useState` polling to `useQuery` targeting the local SQLite database. This provides automatic caching and re-rendering when the Sync Engine pulls new data in the background.
