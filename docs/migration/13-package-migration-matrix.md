# 13. Package Migration Matrix

This matrix maps the exact migration path for critical files from their current location in the monolithic structure to their future isolated package, detailing risk and sprint phasing.

| Current File | Future Package | Reason | Dependencies | Risk | Migration Phase |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `backend/middleware/auth.js` | `@app/auth` | Tenant & session resolution must be universally available. | `jsonwebtoken` | Extreme | Phase 0 |
| `backend/models/product.model.js` | `@app/repositories` | Raw SQL must be abstracted behind the `ProductRepository` interface. | `pg` / `drizzle` | High | Phase 1 |
| `backend/models/sale.model.js` | `@app/repositories` | Raw SQL abstraction. Must strip stock deduction logic first. | `pg` / `drizzle` | Extreme | Phase 1 |
| `backend/models/inventory.model.js`| `@app/repositories` | Raw SQL abstraction. | `pg` / `drizzle` | High | Phase 1 |
| `mobile/src/db/saleQueries.js` | `@app/repositories` | Mobile SQLite abstraction behind `SaleRepository` interface. | `expo-sqlite` | High | Phase 1 |
| `mobile/src/features/pos/hooks/useCart.js` | `@app/sales` | Tax/Discount math is pure business logic (Domain layer). | None | Medium | Phase 2 |
| `backend/controllers/sale.controller.js`| `services/api` + `@app/sales` | Controller must become thin. Orchestration moves to `CheckoutService`. | `@app/validation`, `@app/sales` | High | Phase 2 |
| `backend/controllers/product.controller.js`| `services/api` + `@app/inventory` | Orchestration moves to `InventoryService`. | `@app/validation`, `@app/inventory` | High | Phase 2 |
| `mobile/src/services/syncService.js`| `@app/sync` | Sync queue processing must be agnostic to React Native. | `@app/repositories` | Extreme | Phase 3 |
| `backend/controllers/sync.controller.js`| `services/api` + `@app/sync` | Conflict resolution and delta fetching. | `@app/repositories` | Extreme | Phase 3 |
| `mobile/src/components/*` | `@app/ui` | UI primitives must be shareable with the Web Dashboard. | React Native | Low | Phase 4 |
| `mobile/src/theme/*` | `@app/theme` | Design tokens for consistency. | None | Low | Phase 4 |
| `backend/controllers/report.controller.js` | `services/api` + `@app/finance` | Dashboard analytics extraction. | `@app/repositories` | Low | Phase 4 |

*(Note: Files not listed will generally follow the pattern of their domain parent. e.g., `dashboardQueries.js` follows `report.controller.js` into `@app/finance` or `@app/analytics`).*
