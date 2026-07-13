# Retail OS V2 Schema Change Proposals

This document proposes specific schema improvements to resolve the critical and recommended gaps identified during the database contract audit. Implementing these changes now ensures the schema can support future modules without requiring destructive migrations.

---

## 1. Catalog, Price List & Tax Context

### Proposal 01: Product Variants & Attribute Matrix
* **Reason**: Supports variant combinations (e.g. Size, Color, Flavor) under a single catalog entry.
* **Impact**: Barcodes, price lists, stock levels, and sales invoice lines will point to `product_variants.id` instead of `products.id`.
* **Risk**: High code modification in repositories, but zero data migration risk since we are pre-migration.
* **Recommendation**: Create `product_variants` and `variant_attributes` tables.

### Proposal 02: Multi-Tier Pricing Matrix
* **Reason**: Supports wholesale, retail, happy hour, and contract prices.
* **Impact**: Decouples prices into a flexible rule-based schema:
  - `price_lists` (Header)
  - `price_rules` (Date constraints, volume tiers)
  - `variant_prices` (Specific values)
* **Risk**: Low.
* **Recommendation**: Replace flat price columns with this three-tier pricing structure.

### Proposal 03: Jurisdictional Tax Rules
* **Reason**: Allows tax rate changes without updating product catalog files.
* **Impact**: Decouples taxes into a rule-based schema:
  - `tax_categories` (e.g. "GST 18%")
  - `tax_rules` (CGST/SGST/IGST splits)
  - `tax_jurisdictions` (Location rules)
* **Risk**: Low.
* **Recommendation**: Replace `taxRateId` in products with a foreign key referencing `tax_categories.id`.

---

## 2. Store, Inventory & Device Context

### Proposal 04: Stores, Locations & Terminals Hierarchy
* **Reason**: Differentiates retail stores (with registers/sales) from warehouses (inventory storage only).
* **Impact**: Establishes a multi-level hierarchy:
  - `stores` (Retail outlets)
  - `locations` (Specific storage areas: warehouses, shelves, cold storage)
  - `registers` (Drawer and float configurations)
  - `terminals` (Checkout machines and offline signing keys)
* **Risk**: Low.
* **Recommendation**: Update `locations` and create `stores`, `registers`, and `terminals` tables.

### Proposal 05: Inventory Reservation Lifecycle
* **Reason**: Prevents double-sales and tracks warehouse processing states.
* **Impact**: Creates a `stock_reservations` table tracking the status transitions:
  `Reserved ──► Allocated ──► Picked ──► Packed ──► Dispatched ──► Released`
* **Risk**: Low.
* **Recommendation**: Implement `stock_reservations` in the `inventory` schema.

### Proposal 06: POS Session Cash Counts
* **Reason**: Balances cash drawer expected balances against physical cashier counts.
* **Impact**: Introduces `register_cash_counts` to track opening floats, cash notes, safe drops, and closing drawer balances.
* **Risk**: None.
* **Recommendation**: Connect `register_cash_counts` to `pos_sessions` in the `sales` schema.

---

## 3. Sales Invoice & Payment Allocations

### Proposal 07: Invoice & Payment Allocations
* **Reason**: Decouples sales from payments, supporting split payments and multi-invoice settlements.
* **Impact**: Introduces `invoices` and `payment_allocations` to bridge `sales` and `payments`.
* **Risk**: High code modification in sales repositories.
* **Recommendation**: Implement `invoices` and `payment_allocations` in the `sales` schema.

---

## 4. Accounting, Documents & Workflows

### Proposal 08: Accounting Posting Rules Configuration
* **Reason**: Prevents POS checkout transactions from writing directly to ledger balances.
* **Impact**: Introduces a `posting_rules` table mapping event types to target account debit/credit instructions.
* **Risk**: Low.
* **Recommendation**: Implement `posting_rules` in the `accounting` schema.

### Proposal 09: Configurable Document Numbering
* **Reason**: Generates user-facing document numbers (e.g. `INV-2026-MUM-000104`) using dynamic formats.
* **Impact**: Introduces a sequence engine:
  - `document_sequences` (Atomic counters)
  - `document_formats` (Voucher templates)
* **Risk**: Low.
* **Recommendation**: Implement this sequence builder in the `platform` schema.

### Proposal 10: State Machine Workflow Engine
* **Reason**: Replaces hardcoded status transitions with dynamic authorization routing.
* **Impact**: Introduces `workflows`, `workflow_steps`, and `workflow_transitions` to manage PO and GRN lifecycles.
* **Risk**: Low.
* **Recommendation**: Implement in the `platform` schema.

### Proposal 11: Decoupled Audit Logging
* **Reason**: Decouples technical logging from the domain event store.
* **Impact**: Introduces a dedicated `audit_logs` table to track staff operations (e.g. "Export generated", "Viewed customer credit profile").
* **Risk**: None.
* **Recommendation**: Implement `audit_logs` in the `platform` schema.

---

## 5. Infrastructure Bounded Contexts

### Proposal 12: Printing Queue & Templates
* **Reason**: Decouples receipt layouts and print jobs from POS checkout code.
* **Impact**: Creates a printing context:
  - `print_templates` (Receipt styles)
  - `print_jobs` (Pending jobs queue)
  - `printers` (Hardware addresses)
* **Risk**: None.
* **Recommendation**: Implement in the `platform` schema.

### Proposal 13: Import/Export Job Telemetry
* **Reason**: Tracks data exchanges and row-level error logs.
* **Impact**: Creates exchange tables:
  - `import_jobs` and `import_row_errors`
  - `export_jobs`
* **Risk**: None.
* **Recommendation**: Implement in the `platform` schema.

### Proposal 14: Tiered Feature Flags
* **Reason**: Gates module access based on plan limits and tenant overrides.
* **Impact**: Introduces a three-level hierarchy:
  - `plans`
  - `plan_features`
  - `tenant_feature_flags` and `user_feature_overrides`
* **Risk**: Low.
* **Recommendation**: Implement in the `platform` schema.

### Proposal 15: CQRS Projections & Analytics
* **Reason**: decouples read operations from live database writes.
* **Impact**: Establishes denormalized read model tables:
  - `search_projections`
  - `dashboard_projections`
  - `report_projections`
* **Risk**: None.
* **Recommendation**: Implement in the `sync` schema.
