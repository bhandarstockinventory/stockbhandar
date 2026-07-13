# Phase 1 â€” Workspace Verification Report

## Verification Summary
The workspace is managed as a pnpm monorepo. It contains 3 apps and 22 packages. The workspace **cannot compile or build globally** due to a circular package dependency cycle. Individual package type-checking reveals compile-time errors in the Sales package and outdated mock tests.

---

## Errors & Warnings

### 1. Circular Build Dependency Blockers
- **Error**: Circular package dependency detected: `@app/inventory` <-> `@app/repositories`
- **Root Cause**: 
  - `@app/repositories/src/types.ts` imports `CatalogProduct` from `@app/catalog` and `StockMovement` from `@app/inventory` to define the repository interfaces `IProductRepository` and `IInventoryRepository`.
  - At the same time, `@app/inventory` and `@app/catalog` depend on `@app/repositories` to get their repository types.
- **Affected Packages**: `@app/inventory`, `@app/repositories`
- **Severity**: **P1**

### 2. Sales Handler Compile-Time Failures
- **Error**: Compile-time errors in `packages/sales/src/handlers/SaleHandlers.ts`. Argument of type `{ subtotal: { amount: number... }, ... }` is not assignable to `PipelineTotals`.
- **Root Cause**: The handlers construct plain totals objects like `{ amount: subtotal, currency: 'INR', precision: 2 }` instead of using the required `Money` value object class.
- **Affected Packages**: `@app/sales`
- **Severity**: **P1**

### 3. Missing Domain Classes in Test Suite
- **Error**: Unit tests fail: `Cannot find module '../domain/POSSession'...` and `Cannot find module '../domain/SaleItem'...`.
- **Root Cause**: The domain classes `POSSession.ts` and `SaleItem.ts` were removed or renamed in `packages/sales/src/domain/`, but the tests still import them.
- **Affected Packages**: `@app/sales`
- **Severity**: **P2**

### 4. Stale Build Artifacts
- **Error**: Stale build output in `packages/inventory/dist/index.js` still references `product.getState().isActive` which does not exist in the source code.
- **Root Cause**: Because global builds are blocked by the circular dependency, local package builds are not run automatically, leaving stale compiled artifacts in the repo.
- **Affected Packages**: `@app/inventory`
- **Severity**: **P2**

### 5. Excessive `@ts-nocheck`
- **Error**: Wide usage of `// @ts-nocheck` in core modules (`CheckoutService.ts`, `PgCustomerRepository.ts`, `AdjustStock.ts`, etc.).
- **Root Cause**: Bypassing type safety checks to suppress compiler errors rather than fixing underlying type mismatches.
- **Affected Packages**: Multiple
- **Severity**: **P2**
