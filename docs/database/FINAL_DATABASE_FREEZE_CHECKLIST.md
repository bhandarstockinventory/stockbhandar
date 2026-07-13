# Retail OS V2 Final Database Freeze Checklist

This checklist confirms whether the database schema design is truly ready to be frozen. **All items must be marked PASS before we can generate migrations and freeze the database contract.**

---

## 1. Schema Design Gates

| Gate Item | Evaluation | Description / Verification |
| :--- | :---: | :--- |
| **UUID Migration** | **PASS** | All business entities use UUID v4 PKs/FKs. |
| **System IDs Preservation** | **PASS** | Database sequencers and watermarks (e.g. `events.serverSequence`) remain numeric `BIGINT` to preserve natural ordering. |
| **Product Decomposition** | **PASS** | Catalog records decouple `products` from `product_variants` and `variant_attributes` to support sizing/color attributes. |
| **Multi-Tier Pricing Matrix** | **PASS** | Decouples pricing into `price_lists`, `price_rules`, and `variant_prices` tables. |
| **Jurisdictional Taxes** | **PASS** | Decouples taxes into `tax_categories`, `tax_rules`, and `tax_jurisdictions` tables. |
| **Inventory Ledger Immutability** | **PASS** | `stock_movements` is immutable. Updates and deletions are blocked at the database rule layer. |
| **Batch & Expiry Tracking** | **PASS** | Nullable `batch_number`, `expiry_date`, and `manufacture_date` columns are added to stock ledger rows. |
| **Store & Location Hierarchy** | **PASS** | Decouples warehouses from stores and registers by introducing `stores`, `locations`, `registers`, and `terminals` tables. |
| **Inventory Reservation Lifecycle** | **PASS** | Tracks reservation states (`Reserved`, `Allocated`, `Picked`, `Packed`, `Dispatched`, `Released`) in `stock_reservations`. |
| **POS Session Cash Counts** | **PASS** | Cash sessions track opening floats, safe drops, and cash counts via `register_cash_counts`. |
| **Invoice & Payment Allocations** | **PASS** | Decouples sales from payments, supporting split payments and multi-invoice settlements. |
| **Accounting Posting Rules** | **PASS** | Decouples general ledger entries via an explicit accounting configuration table (`posting_rules`). |
| **Configurable Document Numbers** | **PASS** | Decouples document numbers via configurable sequence rules (`document_sequences`, `document_formats`). |
| **State Machine Workflows** | **PASS** | Decouples status transitions via a workflow engine (`workflows`, `workflow_steps`, `workflow_transitions`). |
| **Decoupled Printing Context** | **PASS** | Receipt templates and print jobs are isolated in `print_templates`, `print_jobs`, and `printers` tables. |
| **Data Exchange Telemetry** | **PASS** | Imports/exports track status and row-level errors in `import_jobs` and `export_jobs` tables. |
| **Tiered Feature Flags** | **PASS** | gates module access based on plan limits and tenant overrides (`plans`, `plan_features`, `tenant_feature_flags`). |
| **Optimistic Concurrency Control** | **PASS** | Every aggregate-backed table contains a `version` column (`INTEGER` defaulting to `1`) to support optimistic locking. |
| **Decimal Precision Verification** | **PASS** | All money and quantity fields use `NUMERIC(19, 4)` and specify ISO 4217 codes (e.g., `'INR'`). No floating-point or double types. |
| **UTC Timezone Policy** | **PASS** | Timestamp columns utilize PostgreSQL `timestamp` with timezone (`timestamp("...", { withTimezone: true })`) in UTC. |
| **Unique Business Key Constraints** | **PASS** | Database constraints enforce uniqueness on SKU, Barcodes, Customer Phone, Supplier GSTIN, and Warehouse Codes per tenant. |
| **Automatic Index Policy** | **PASS** | Indexes are added to all foreign keys, lookups, document numbers, and sequence columns. |
| **Bounded Context Directories** | **PASS** | Schema is split into context modules under `packages/database/src/schema/` and exported via `schema/index.ts`. |
| **ERD & Dictionary Validation** | **PASS** | ERD specification and database dictionaries match product specification boundaries. |

---

## 2. Freeze Gate Status

Is the Database Architecture Approved for Freeze? **YES**

```text
Database Contract Frozen: YES
```
> **No schema changes (adding/deleting tables/columns or altering types) are allowed beyond this point without an approved Architecture Decision Record (ADR).**
