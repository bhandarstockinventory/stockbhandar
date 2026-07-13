# Retail OS V2 Future Module Compatibility

This document verifies how the modular database schema supports future modules and retail verticals without requiring structural redesign.

---

## 1. Core Retail OS Modules

### A. Point of Sale (POS) & Returns
* **Schema Support**:
  - `pos_sessions` tracks register cash drawers, opening floats, safe drops, and closing cash counts via `register_cash_counts`.
  - `sales` and `sale_items` record checkout invoices.
  - `payments` and `payment_allocations` decouple sales from payments, supporting split payments and multi-invoice settlements.
  - Returns are supported through reversing transactions. A return references the original `sale_id`, inserts negative ledger lines in `customer_ledger` and `stock_movements`, and logs the action in the outbox.

### B. Inventory Management & Multi-Warehouse
* **Schema Support**:
  - `locations` supports multiple storage warehouses, retail outlets, shelves, and vans using the `type` column.
  - `stock_movements` (immutable ledger) and `stock_levels` (fast lookups) track stock per location.
  - `stock_transfers` tracks inventory dispatch, transit, and receipt between godowns.
  - `stock_reservations` tracks the complete reservation lifecycle:
    `Reserved ──► Allocated ──► Picked ──► Packed ──► Dispatched ──► Released`

### C. Customer Credit (Khata) & Loyalty
* **Schema Support**:
  - `customers.credit_limit` and `total_due` track credit boundaries.
  - `customer_ledger` logs charge, payment, and credit adjustment entries.
  - `loyalty_programs` and `loyalty_transactions` track point earned/redeemed balances.

### D. Procurement & Supplier Accounts (AP)
* **Schema Support**:
  - `suppliers` and `supplier_ledger` track account payables.
  - `purchase_orders` and `purchase_order_items` manage supply requests.
  - `goods_receipts` and `goods_receipt_items` manage physical receipt counts and verify land cost averages.

### E. Double-Entry Accounting, Expenses & GST
* **Schema Support**:
  - `ledger_accounts` (Chart of Accounts), `journals` (JV headers), and `ledger_entries` (debits/credits) support complete general ledger accounting.
  - `posting_rules` maps events to target ledger accounts dynamically.
  - `expenses` tracks operational expenditures paid from the cash drawer or bank.
  - `gst_filings` maps CGST/SGST/IGST returns and taxable turnover per fiscal period.

---

## 2. Specialized Vertical Workflows

### A. Grocery (Fractional Quantities & Barcodes)
* **Schema Support**:
  - `Quantity` uses the `NUMERIC(19, 4)` data type, which supports fractional quantities (e.g. 1.345 kg of apples).
  - `product_barcodes` maps multiple EAN/UPC barcodes to variants, supporting loose items.

### B. Pharmacy (Batches, Expiry & Lots)
* **Schema Support**:
  - Nullable fields `batch_number` and `expiry_date` in `stock_movements` enable tracking inventory items by lot and expiry.
  - Pharmacy sales select specific batches from the `stock_levels` lookup, ensuring expired inventory is blocked at the cashier interface.

### C. Electronics (Serial Numbers & Warranty)
* **Schema Support**:
  - Serial number tracking is supported via the `product_serials` table (to be added as an extension) or by logging unique serial strings inside `stock_movements.reason` or `metadata`.
  - Sale invoice metadata tracks serial numbers for warranty validation.

### D. Restaurants (Modifiers, Kitchen Tickets & Tables)
* **Schema Support**:
  - Restaurant seating is mapped to `locations` with `type = 'table'`.
  - Tables for modifiers (`product_modifiers`) and combo recipes (`product_combos`) link to `product_variants.id` without changing variant tables.
  - POS checkout items support custom configuration states (e.g. "no onions") in `sale_items.metadata` JSON fields.

---

## 3. Super Admin & SaaS Administration

### A. Tenant Isolation & Subscriptions
* **Schema Support**:
  - `tenants` and `businesses` separate billing clients from corporate tax entities.
  - `subscriptions` tracks active plans.
  - `tenant_feature_flags` and `user_feature_overrides` gate module licenses based on plan limits.

### B. Device Registry & Fleet Management
* **Schema Support**:
  - `terminals` registers physical checkout machines.
  - Device telemetry, printing capabilities, and offline signing keys are stored in `terminals.metadata` or separate hardware tables.
