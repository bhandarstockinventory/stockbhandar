# Domain Policy Library

This library collects all executable domain policies in Retail OS V2. Business rules must be isolated within these classes and must never be scattered across application handlers, repositories, or UI hooks.

---

## 1. Inventory & WMS Policies

### A. InventoryPolicy
* **Rule**: Evaluates current stock availability against reorder thresholds.
* **Logic**:
  ```typescript
  export class InventoryPolicy {
    static shouldTriggerReorderWarning(current: Quantity, reorderLevel: Quantity): boolean {
      return current.lessThanOrEqual(reorderLevel);
    }
    static canReceiveStock(location: Location): boolean {
      return location.isActive && location.type !== 'virtual';
    }
  }
  ```

### B. ReservationPolicy
* **Rule**: Enforces reservation duration leases and lease extension permissions.
* **Logic**:
  - Lease duration defaults to **15 minutes** for online shopping carts, and **24 hours** for retail hold orders.
  - Expired reservations must release stock atomically.

---

## 2. Store Sales & POS Policies

### A. SalePolicy
* **Rule**: Restricts checkout permissions based on register and cashier status.
* **Logic**:
  - A sale can be finalized only when the cashier session status is `'OPEN'`.
  - Cash drawers must not exceed a maximum cash limit (e.g. ₹50,000) without triggering a mandatory safe-drop warning command.

### B. PricingPolicy
* **Rule**: Resolves the active price list and evaluates minimum order quantities.
* **Logic**:
  - Compares pricing rules to select the best price for the customer's loyalty tier.

---

## 3. Tax & Accounting Policies

### A. TaxPolicy
* **Rule**: Evaluates CGST, SGST, and IGST allocations for Indian compliance.
* **Logic**:
  - If the store location state matches the customer delivery state: apply CGST + SGST (split equally).
  - If they differ: apply IGST.
  - Enforces HSN code mapping lookups for product tax classification.

### B. AccountingPolicy
* **Rule**: Validates double-entry balance conditions for journal entries.
* **Logic**:
  - Verifies that the sum of debit entries matches the sum of credit entries.
  - Rejects postings where transaction date falls within a closed fiscal period.

---

## 4. Platform Security Policies

### A. PermissionPolicy
* **Rule**: Evaluates roles and scopes.
* **Logic**:
  - Maps user roles (e.g., `CASHIER`, `STORE_MANAGER`) to granular permission scopes:
    - `CASHIER` $\rightarrow$ Allowed: POS checkouts and returns. Forbidden: Stock adjustments.
    - `STORE_MANAGER` $\rightarrow$ Allowed: Stock adjustments and cashier session reconciliations.
