# 05. Business Logic Extraction Plan

This document identifies where business logic currently lives inappropriately and maps it to its future home in the V2 architecture.

## 1. Extraction Mapping

| Current Location | Logic Type | Target V2 Location | Action Required |
| :--- | :--- | :--- | :--- |
| `mobile/.../hooks/useCart.js` | Tax/Total Calculation | `packages/sales/src/domain/Sale.ts` | **Move to Domain.** Extract into a pure TypeScript class. UI hooks will instantiate `new Sale(items)` and call `sale.calculateTotals()`. |
| `backend/models/sale.model.js` | Stock deduction | `packages/inventory/src/services/InventoryService.ts` | **Move to Application Service.** Remove from sales SQL transaction. Handle via `SaleCompleted` event consumer. |
| `backend/models/inventory.model.js` | Stock move validation (INTERNAL vs LOSS) | `packages/inventory/src/domain/StockMove.ts` | **Move to Domain.** The validation logic belongs inside the Entity, enforcing invariants before saving. |
| `backend/models/session.model.js` | Expected Cash calculation | `packages/sales/src/domain/POSSession.ts` | **Move to Domain.** Pure math based on cash in/out and opening cash. |
| `mobile/src/db/productQueries.js` | Search/Filter logic | `packages/repositories/src/sqlite/ProductRepo.ts` | **Move to Repository.** Encapsulate inside a standardized interface. |
| `backend/controllers/subscription.controller.js` | Module entitlement checks | `packages/auth/src/middleware/RequireModule.ts` | **Move to Shared Package.** Make it a reusable middleware for Fastify. |

## 2. Refactoring Phases

### Phase 1: Create Domain Packages
- Create `@app/sales`, `@app/inventory`, `@app/crm`.
- Write pure TypeScript classes (Entities) with unit tests for `calculateTotal`, `applyDiscount`, etc.
- **Risk:** Zero. We are just writing code alongside the existing app.

### Phase 2: Hook Rewiring (Frontend)
- Update `useCart.js` to import and use the new `@app/sales` pure functions instead of doing math locally.
- **Risk:** Low. If tests pass on the pure functions, the UI will behave identically.

### Phase 3: Service Extraction (Backend)
- Remove logic from Express Controllers and wrap the old raw SQL queries inside Application Services.
- **Risk:** Medium. Requires careful testing of API endpoints to ensure JSON contracts do not break.
