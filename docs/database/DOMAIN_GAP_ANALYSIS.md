# Retail OS V2 Domain Gap Analysis

This document identifies missing entities, columns, and relationships in the database contract. It groups gaps by severity to define what must be modified in the database contract during this Step 1A recovery phase.

---

## 1. Severity Classifications

### A. Critical Gaps
*Must be resolved in Recovery Step 1A.* These are foundational structural omissions. Failing to resolve them now will lead to destructive migrations, data loss, or significant core codebase rewrites later.

### B. Recommended Gaps
*Should be resolved in Recovery Step 1A or pre-declared as optional/nullable fields.* These support features like variant tracking, batch expiration, and store hierarchies.

### C. Future Gaps
*Can be added later.* These do not require changing existing columns or foreign key constraints. They can be introduced as new, separate tables or optional, nullable extension columns when their respective modules are recovered.

---

## 2. Gap Identification Matrix

### A. Catalog, Price List & Tax Domain
* **Critical**:
  - Decoupling `products` from `product_variants` and `variant_attributes`.
  - Upgrading pricing from a simple flat column to a multi-tier structure (`price_lists`, `price_rules`, `variant_prices`).
  - Decoupling taxes into a rule-based engine (`tax_categories`, `tax_rules`, `tax_jurisdictions`).
* **Recommended**:
  - Adding nullable batch and expiry tracking columns (`batch_number`, `expiry_date`, `manufacture_date`) to the inventory ledger.

### B. Inventory & WMS
* **Critical**:
  - Replacing the generic `locations` table with a store and location hierarchy (stores, locations, registers, terminals).
  - Adding an inventory reservation lifecycle mapping (`stock_reservations` supporting `status: Reserved ──► Allocated ──► Picked ──► Packed ──► Dispatched ──► Released`).
* **Recommended**:
  - Adding a `bin_location` VARCHAR column to stock movement and level tables.
* **Future**:
  - Stock count reconciliation sheets (`stock_counts`).

### C. Sales, Invoices & Payments
* **Critical**:
  - Decoupling sales from payments by introducing a payment allocation bridge (`invoices`, `payments`, `payment_allocations`).
  - Expanding POS sessions to track drawer floats, safe drops, and cash counts (`register_cash_counts`).
* **Future**:
  - Customer loyalty point rules configurations (`loyalty_programs`, `loyalty_transactions`).

### D. Accounting, Documents & Workflows
* **Critical**:
  - Decoupling general ledger entries via an explicit accounting configuration table (`posting_rules`).
  - Decoupling document numbers via configurable sequence rules (`document_sequences`, `document_formats`).
  - Decoupling hardcoded status states via a workflow transition engine (`workflows`, `workflow_steps`, `workflow_transitions`).
* **Recommended**:
  - Adding a separate `audit_logs` table (to prevent storing technical logs in the domain `events` store).
* **Future**:
  - Fiscal periods ledger locks (`fiscal_periods`).

### E. Infrastructure & Telemetry (Printing, Imports/Exports, Flags)
* **Critical**:
  - Isolating the print queue and templates into a dedicated printing context (`print_templates`, `print_jobs`, `printers`).
  - Isolating import/export operations into a data exchange context (`import_jobs`, `export_jobs`).
  - Implementing plan-level feature gating and overrides (`plans`, `plan_features`, `tenant_feature_flags`).
* **Recommended**:
  - Incremental search projections (`search_projections`).
  - Sync conflict logging and watermark tracking (`device_sync_states`, `sync_conflicts`).
