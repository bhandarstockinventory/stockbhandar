# 🛠️ The Optimized Execution Strategy (Custom POS)

To build a massive Retail OS without breaking the existing app or creating technical debt, we must execute the `TODO.md` in a highly structured, piecemeal manner. This document outlines the highly optimized, step-by-step coding plan.

---

## 🛑 Phase 0: The Core Migration (Days 1-2)
*Before adding any new features, we must upgrade the existing infrastructure to support enterprise scale.*

### 1. Install Enterprise Packages
We will install the foundational libraries that guarantee 60FPS and robust state management.
\`\`\`bash
# Mobile
npx expo install @shopify/flash-list @gorhom/bottom-sheet react-native-reanimated react-native-gesture-handler zustand

# Backend
pnpm add zod joi bullmq ioredis
\`\`\`

### 2. Move to Feature-Sliced Design (FSD)
We will restructure the `mobile/src/` directory immediately.
- Move `BillingScreen`, `CartItem`, `Numpad` into `src/features/pos/`
- Move `InventoryScreen`, `AddProductScreen` into `src/features/inventory/`
- Move shared UI (Buttons, Theme) into `src/shared/ui/`
- *Why?* This prevents `src/components` and `src/screens` from containing 100+ completely unrelated files.

### 3. State Management Switch
- Refactor the Cart and Authentication state from React Context to **Zustand**.
- *Why?* Context triggers an app-wide re-render when the cart changes. Zustand allows specific components (like the Floatin Cart Badge) to subscribe *only* to item quantities, keeping the rest of the list buttery smooth.

### 4. FlashList Upgrade
- Replace `FlatList` in `InventoryScreen.js` and `BillingScreen.js` (Cart) with `@shopify/flash-list`.
- Provide an estimated item size (e.g., `estimatedItemSize={80}`). 

---

## 🧱 Phase 1: Database & Network Armor (Days 3-4)

### 1. Backend Validation
- Wrap all backend routes (like `POST /sync/batch`) with strict `Zod` validation schemas.
- If a mobile app sends corrupted JSON, the API must reject it with a 400 Bad Request instead of failing silently or putting junk in the DB.

### 2. Sync Pagination
- Modify `syncService.js` and `sync.controller.js` to accept `limit` and `offset` cursors.
- *Why?* If a user logs into a new tablet and their wholesale business has 15,000 products, returning 15,000 JSON objects in one `/sync` pull will crash Node.js and the mobile app. We must pull in chunks of 500.

---

## 🏭 Phase 2+: The "Factory Line" Module Build Pattern

For every module listed in the `TODO.md` (e.g., Phase 1: GST Invoicing, Phase 2: Purchase Orders), we will strictly follow this 5-step optimized loop. 

**Example Workflow: Building "Purchase Orders"**

1. **DB Schema & Sync (Backend & Mobile)**
   - Add `purchase_orders` and `po_items` to Postgres using migrations.
   - Add the same tables to SQLite in `database.js`.
   - Update the `/sync` pull and push endpoints to handle the new `purchase_orders` payload.
2. **Backend API & Validation**
   - Create `purchases.routes.js` and `purchases.controller.js`.
   - Define Zod schemas for PO creation.
3. **Local Queries (`mobile/src/features/purchases/queries.js`)**
   - Write local SQLite functions: `createPO()`, `getPOs()`. 
   - Ensure `createPO` instantly queues a `create_purchase_order` action in `sync_queue`.
4. **Zustand Store**
   - Create `usePurchaseStore.js` to hold the currently selected supplier and basket of PO items.
5. **UI & Integration**
   - Build `PurchasesScreen.js` and `CreatePOScreen.js` using `FlashList`.
   - Use `@gorhom/bottom-sheet` for selecting the supplier.
   - Wrap the new screens in `ModuleGate` requesting the `purchases` permission.

---

## 🚀 Optimization Golden Rules (Do Not Violate)

1. **No Network Waiting for UI:** Everything writes to SQLite. The UI unblocks *immediately*. `syncService` handles the background push.
2. **Debounce Inputs:** All search bars must have a `lodash/debounce` of 300ms. Do not run `SELECT * FROM products LIKE %query%` on every single keystroke.
3. **Lazy Loading:** For images or heavy SVGs, use `react-native-fast-image` or `expo-image`.
4. **Transactions for Multi-Table Writes:** In backend controllers, if you charge a customer, deduct stock, and create a sale item, it MUST be wrapped in a database `BEGIN; ... COMMIT;` transaction.
5. **Idempotent Retries:** Network requests can fail mid-flight. Ensure the backend doesn't deduct stock twice if the mobile app retries a payload because it didn't receive the 200 OK. Every sync payload must carry a unique `local_id`.

---

## Next Steps
To begin execution, we should start at **Phase 0** and migrate to `FlashList` and `Zustand` to fortify the base before we stack more features on top.
