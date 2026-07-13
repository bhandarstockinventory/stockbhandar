# Retail OS V2 Database Architecture Review

This document provides a systematic review of the database contract against the 10-year enterprise Retail OS requirements. It defines the structural constraints and provides the architectural framework for long-term scalability.

---

## 1. Catalog, Price List & Tax Domain

### A. Decomposing the "Product" Concept
The schema decouples product catalog configurations into discrete concepts:
* **CatalogProduct**: Stores corporate SKU descriptors, classifications (categories, brands), and compliance tags (HSN/SAC).
* **ProductVariant**: Holds variant combinations (e.g. Size, Color, Flavor, Model) under a product.
* **Barcode**: Maps barcode numbers (EAN13, UPC) to variants.
* **VariantPrice**: Links prices to variants through a flexible pricing matrix.

### B. Multi-Tier Price Lists
To support wholesale, retail, dealer, happy hour, and contract prices, the pricing system uses a decoupled three-tier hierarchy:
```text
Price List (Header) ──► Price Rule (Conditions/Dates) ──► Variant Price (Value)
```
* **Price List**: Defines the catalog segment (e.g. "Wholesale Mumbai").
* **Price Rule**: Stores constraints (e.g. active dates, minimum quantity volume tiers).
* **Variant Price**: The specific price value (`NUMERIC(19, 4)`) mapped to `product_variants.id`.

### C. Modular Tax System
Tax parameters are isolated from products to support GST revisions and local jurisdictions:
```text
Tax Category ──► Tax Rule ──► Jurisdiction ──► Effective Date
```
* **Tax Category**: Mapped to variants (e.g. "GST 18%").
* **Tax Rule**: Maps CGST, SGST, IGST percentage allocations.
* **Jurisdiction**: Evaluates customer and store locations.
* **Effective Date**: Ensures compliance changes automatically apply at set dates.

---

## 2. Inventory Domain & Reservation Lifecycle

### A. Stock Ledger Immutability
* The `stock_movements` table is the only authoritative source of inventory state.
* The `stock_levels` table is a denormalized read-optimized view reconstructed from the ledger.

### B. Reservation Lifecycle
Inventory reservations support complete warehouse processing states:
```text
Reserved ──► Allocated ──► Picked ──► Packed ──► Dispatched ──► Released
```
* **Reserved**: Temporary lock during checkout (with lease expiration).
* **Allocated**: Reserved stock mapped to a verified order.
* **Picked / Packed**: Item ready for delivery.
* **Dispatched**: Deducted from store level, added to transit.
* **Released**: Reservation cancelled; stock returned to availability.

---

## 3. Store Hierarchy & Location Management

The organizational hierarchy separates corporate ownership from store structures and locations:
```text
Tenant ──► Business ──► Store ──► Location ──► Register ──► Terminal ──► Device
```
* **Tenant**: SaaS subscriber account (owns billing, licensing, and tenant settings).
* **Business**: Corporate entity (owns legal profiles, GSTINs, and company tax configurations).
* **Store**: Retail outlet (owns POS transactions, registers, and localized client sales).
* **Location**: Storage areas within stores or godowns (Warehouses, Shelves, Vans, Cold Storage).
* **Register**: Physical checkout drawer (owns float configurations and cashier sessions).
* **Terminal**: Physical machine (device keys, offline signing records).
* **Device**: Core peripheral devices (receipt printers, scales, scanners).

---

## 4. Sales Invoice & Payment Allocations

To support partial payments and split billing, sales and payments are decoupled using an allocation bridge:
```text
Sale (Order) ──► Invoice ──► Payment Allocation ───◄ Payment
```
* **Sale / Order**: Records order lines.
* **Invoice**: The legal document requesting payment.
* **Payment Allocation**: Maps payments to invoices, enabling:
  - One payment settling multiple invoices (e.g., customer paying outstanding Khata balances).
  - Multiple payments settling a single invoice (e.g., split cash/UPI checkouts).
* **Payment**: The financial transaction receipt.

---

## 5. Decoupled Accounting & Posting Rules

The database uses a decoupled accounting ledger to prevent POS transactions from writing directly to ledger balances:
* **Posting Rules Table**: Maps event types to accounts:
  ```text
  Event: SaleCompleted ──► Debit: Cash Account (+100)
                       ──► Credit: Sales Revenue (+85)
                       ──► Credit: GST Output Tax (+15)
  ```
* **General Ledger Book**:
  - `ledger_accounts` (Chart of Accounts).
  - `journals` (JV transactions).
  - `ledger_entries` (Individual debits and credits).

---

## 6. Document Numbering Engine

Voucher numbers are generated using database sequences and format configurations:
```text
Document Type ──► Sequence ──► Format ──► Generated Number
```
* **Document Type**: PO, GRN, INV, JV.
* **Sequence**: Incremental atomic integers.
* **Format**: String builders (e.g., `INV-{YYYY}-{STORE_CODE}-{SEQ:6}`).
* **Generated Number**: User-facing document ID (e.g., `INV-2026-MUM-000104`).

---

## 7. Sync, Search, & Telemetry Infrastructure

### A. Offline Sync State
* **device_sync_states** tracks client device watermarks (`last_server_sequence`, `last_client_sequence`).
* **sync_conflicts** logs key collisions or write order updates.

### B. CQRS Search Projections
Search queries target denormalized projections (`search_projections`), rather than running slow SQL lookups on active tables:
* Projections are updated asynchronously using database outbox changes.

### C. Separate Audit Logs
Audit logging is decoupled from the Event Store:
* **Event Store (`events`)**: Persistent domain events.
* **Audit Logs (`audit_logs`)**: Technical action traces (e.g., "User viewed customer records", "Export generated").

---

## 8. Platform Modules (Workflows, Printing, & Shifts)

* **POS Sessions & Registers**: Cash sessions track opening floats, cash counts, safe drops, and closing reconciliations.
* **Workflows**: Transitions use a configurable engine mapping states and approvals (`workflows`, `workflow_steps`, `workflow_transitions`), rather than using hardcoded values.
* **Printing**: Isolated printing context (`print_templates`, `print_jobs`, `printers`).
* **Imports / Exports**: Tracks data exchanges with dedicated job statuses (`import_jobs`, `export_jobs`) and row-level error reporting.
* **Feature Flags**: Tiered validation rules (`plans`, `plan_features`, `tenant_feature_flags`, `user_feature_overrides`).
