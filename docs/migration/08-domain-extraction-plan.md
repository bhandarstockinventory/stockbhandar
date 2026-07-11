# 08. Domain Extraction Plan

This document details how the monolithic feature folders and controllers will be broken apart into physically isolated Domain Packages (`packages/*`).

## 1. Domain: Inventory (`packages/inventory`)
- **Current Files:** `mobile/src/features/inventory/*`, `backend/controllers/product.controller.js`, `inventory.controller.js`, `backend/models/product.model.js`, `inventory.model.js`.
- **Target Architecture:** `Product` and `StockMove` Entities. `InventoryService` for orchestrating transfers.
- **Required Refactors:** Extract stock deduction out of `sale.model.js` and move it into an event listener within the Inventory package.
- **Risk:** High. Stock accuracy is critical.
- **Migration Order:** 1

## 2. Domain: Sales (`packages/sales`)
- **Current Files:** `mobile/src/features/pos/*`, `backend/controllers/sale.controller.js`, `session.controller.js`, `backend/models/sale.model.js`, `session.model.js`.
- **Target Architecture:** `Sale`, `SaleItem`, `POSSession` Entities. `CheckoutService`, `SessionService`.
- **Required Refactors:** Decouple tax calculation from UI components. Remove direct mutation of `customers` table from sales checkout.
- **Risk:** High. Revenue generation must not halt.
- **Migration Order:** 2 (Depends on Inventory interfaces).

## 3. Domain: CRM (`packages/crm`)
- **Current Files:** `mobile/src/features/crm/*`, `backend/controllers/customer.controller.js`, `backend/models/customer.model.js`.
- **Target Architecture:** `Customer`, `CustomerLedger` Entities. `KhataService`.
- **Required Refactors:** Change the static `total_due` column updates into a ledger-based append-only insert model.
- **Risk:** Medium.
- **Migration Order:** 3

## 4. Domain: Procurement (`packages/procurement`)
- **Current Files:** `mobile/src/features/procurement/*`, `backend/controllers/supplier.controller.js`.
- **Target Architecture:** `PurchaseOrder`, `Supplier` Entities. `PurchasingService`.
- **Required Refactors:** Current supplier stock adjustments use basic `adjustStock`. Must be upgraded to formal `PurchaseReceived` events.
- **Risk:** Low. (Currently a light feature).
- **Migration Order:** 4

## 5. Domain: Identity & Platform (`packages/auth`)
- **Current Files:** `backend/middleware/auth.js`, `mobile/src/context/AuthContext.js`, `backend/models/user.model.js`, `subscription.model.js`.
- **Target Architecture:** `Tenant`, `User`, `Role` Entities. `PermissionService`, `AuthService`.
- **Required Refactors:** Hardcoded roles must map to granular permissions. Tenant scoping must be enforced via middleware across all Fastify routes.
- **Risk:** Extreme. If broken, users cannot log in.
- **Migration Order:** Phase 0 (Must be done before any APIs are migrated).
