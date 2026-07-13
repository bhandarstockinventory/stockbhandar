# Retail OS V2 Database Dictionary

This document serves as the master reference dictionary for all database tables, columns, indexes, and constraints in Retail OS V2.

---

## 1. Table Registry & Meta Policies

| Table Name | Purpose | Aggregate Owner | Mutable? | Supports Soft Delete? | Row Audit? |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **tenants** | SaaS client isolation registry | Tenant | YES | NO | NO |
| **businesses** | Business profile details | Tenant | YES | NO | NO |
| **users** | Cashiers and store operator accounts | User | YES | YES (`deleted_at`) | YES |
| **permission_grants** | Granular security access map | User | YES | NO | NO |
| **subscriptions** | Billing active tier registry | Tenant | YES | NO | NO |
| **document_sequences**| Sequential voucher numbers tracking | Settings | YES | NO | NO |
| **document_formats** | Custom voucher prefix formatting | Settings | YES | NO | NO |
| **tenant_settings** | Localization config (timezone/currency)| Settings | YES | NO | NO |
| **categories** | Product catalog divisions | Product | YES | YES (`deleted_at`) | YES |
| **brands** | Product catalog trade brands | Product | YES | YES (`deleted_at`) | YES |
| **units** | Product stock measurements | Product | YES | YES (`deleted_at`) | YES |
| **tax_rates** | Localized GST rates definitions | Product | YES | YES (`deleted_at`) | NO |
| **price_lists** | Price tier groups | Product | YES | YES (`deleted_at`) | NO |
| **products** | Sellable product catalog | Product | YES | YES (`deleted_at`) | YES |
| **product_barcodes** | Upc/Ean scanning numbers | Product | YES | NO | NO |
| **product_prices** | Pricelist item mappings | Product | YES | YES (`deleted_at`) | NO |
| **locations** | Stores and Warehouses/Godowns | Location | YES | YES (`deleted_at`) | YES |
| **inventory_transactions**| Internal stock change tracking | StockMovement | NO | NO | NO |
| **stock_movements** | Immutable stock ledger | StockMovement | NO | NO | NO |
| **stock_levels** | Denormalized current stock level lookups| StockLevel | YES | NO | NO |
| **stock_transfers** | Godown stock transport orders | StockTransfer | YES | YES (`deleted_at`) | YES |
| **customers** | Buyer profiles and credit limits | Customer | YES | YES (`deleted_at`) | YES |
| **customer_ledger** | Customer debit/credit khata history | Customer | NO | NO | NO |
| **loyalty_programs** | Point rules settings | Customer | YES | NO | NO |
| **loyalty_transactions**| Customer points balance log | Customer | NO | NO | NO |
| **pos_sessions** | Cashier drawer register shifts | POSSession | YES | NO | NO |
| **sales** | POS checkout sale invoices | Sale | NO | NO | NO |
| **sale_items** | Invoice checkout line items | Sale | NO | NO | NO |
| **payments** | Settle receipt cash/digital logs | Sale | NO | NO | NO |
| **suppliers** | Vendor details and payables | Supplier | YES | YES (`deleted_at`) | YES |
| **supplier_ledger** | Supplier invoice/payment entries | Supplier | NO | NO | NO |
| **purchase_orders** | Requisitions to vendors | Purchase | YES | NO (Cancelable) | NO |
| **purchase_order_items**| Items ordered lines | Purchase | YES | NO | NO |
| **goods_receipts** | GRN verification reports | Purchase | YES | NO | NO |
| **goods_receipt_items**| GRN items arrived counts | Purchase | YES | NO | NO |
| **expenses** | Shop cost audit records | Expense | NO | NO | NO |
| **journals** | Balanced ledger double-entry voucher | Journal | NO | NO | NO |
| **ledger_accounts** | Chart of Accounts definitions | Journal | YES | NO | NO |
| **ledger_entries** | Debit/Credit voucher lines | Journal | NO | NO | NO |
| **gst_filings** | Monthly tax filing logs | Journal | YES | NO | NO |
| **events** | Permanent Event Store | Event | NO | NO | NO |
| **outbox** | Temporary queue processor outbox | Outbox | YES | NO | NO |
| **snapshots** | Checkpoints for aggregate hydration | Snapshot | YES | NO | NO |

---

## 2. Platform Schema Specifications

### tenants
* `id` (UUID, Primary Key): Unique tenant identifier.
* `business_name` (VARCHAR(255), Not Null): Retailer corporate name.
* `plan_tier` (VARCHAR(50), Not Null, Default `'STARTER'`): Starter, Growth, or Enterprise.
* `status` (VARCHAR(50), Not Null, Default `'ACTIVE'`): Active, Suspended, or Archived.
* `created_at` (TIMESTAMP WITH TIME ZONE, Not Null): Timestamp of tenant registration.
* `updated_at` (TIMESTAMP WITH TIME ZONE, Not Null): Timestamp of tenant modification.

### users
* `id` (UUID, Primary Key): Unique cashier/manager identifier.
* `tenant_id` (UUID, Foreign Key -> tenants.id, Not Null): Isolation scoping.
* `business_id` (UUID, Foreign Key -> businesses.id, Not Null): Associated business branch.
* `name` (VARCHAR(150), Not Null): Staff member name.
* `phone` (VARCHAR(50), Not Null): Phone number.
* `email` (VARCHAR(255), Nullable): Contact email address.
* `password_hash` (VARCHAR(255), Not Null): Encrypted auth token.
* `role` (VARCHAR(50), Not Null, Default `'CASHIER'`): User RBAC permission role.
* `is_active` (BOOLEAN, Not Null, Default `TRUE`): Active state controller.
* `version` (INTEGER, Not Null, Default `1`): Optimistic concurrency lock.
* `created_at` (TIMESTAMP WITH TIME ZONE, Not Null)
* `updated_at` (TIMESTAMP WITH TIME ZONE, Not Null)
* `deleted_at` (TIMESTAMP WITH TIME ZONE, Nullable): Soft-delete timestamp.
* `created_by` (UUID, Nullable)
* `updated_by` (UUID, Nullable)
* `deleted_by` (UUID, Nullable)

---

## 3. Catalog Schema Specifications

### products
* `id` (UUID, Primary Key): Unique item identifier.
* `tenant_id` (UUID, Foreign Key -> tenants.id, Not Null): Isolation scoping.
* `business_id` (UUID, Foreign Key -> businesses.id, Not Null): Scoping.
* `category_id` (UUID, Foreign Key -> categories.id, Nullable): Category relation.
* `brand_id` (UUID, Foreign Key -> brands.id, Nullable): Brand relation.
* `unit_id` (UUID, Foreign Key -> units.id, Nullable): Product unit of measure.
* `tax_rate_id` (UUID, Foreign Key -> tax_rates.id, Nullable): Associated GST profile.
* `name` (VARCHAR(255), Not Null): Catalog title.
* `sku` (VARCHAR(100), Not Null): Stock Keeping Unit business key (Indexed, Unique per tenant).
* `description` (TEXT, Nullable)
* `cost_price` (NUMERIC(19, 4), Not Null, Default `0.0000`): Cost price (used in margin calculations).
* `retail_price` (NUMERIC(19, 4), Not Null, Default `0.0000`): Selling price.
* `hsn_code` (VARCHAR(10), Nullable): Indian HSN compliance code.
* `track_inventory` (BOOLEAN, Not Null, Default `TRUE`): If false, stock validations are ignored.
* `reorder_level` (NUMERIC(19, 4), Not Null, Default `0.0000`): Trigger count for low-stock warnings.
* `is_active` (BOOLEAN, Not Null, Default `TRUE`)
* `version` (INTEGER, Not Null, Default `1`): Optimistic concurrency lock.
* `created_at` (TIMESTAMP WITH TIME ZONE, Not Null)
* `updated_at` (TIMESTAMP WITH TIME ZONE, Not Null)
* `deleted_at` (TIMESTAMP WITH TIME ZONE, Nullable): Soft-delete.
* `created_by` (UUID, Nullable)
* `updated_by` (UUID, Nullable)
* `deleted_by` (UUID, Nullable)

---

## 4. Sales Schema Specifications

### sales
* `id` (UUID, Primary Key): Unique checkout invoice identifier.
* `tenant_id` (UUID, Foreign Key -> tenants.id, Not Null)
* `store_id` (UUID, Foreign Key -> locations.id, Not Null): Store transaction scoping.
* `user_id` (UUID, Foreign Key -> users.id, Not Null): Cashier identifier.
* `customer_id` (UUID, Foreign Key -> customers.id, Nullable): Customer invoice association.
* `register_session_id` (UUID, Foreign Key -> pos_sessions.id, Not Null): Cash drawer shift link.
* `terminal_id` (VARCHAR(100), Nullable): Physical machine identifier.
* `business_transaction_id` (UUID, Foreign Key -> inventory_transactions.id, Not Null): Inventory transaction trace.
* `idempotency_key` (VARCHAR(100), Not Null): Unique key matching sync payloads.
* `subtotal` (NUMERIC(19, 4), Not Null, Default `0.0000`)
* `tax_total` (NUMERIC(19, 4), Not Null, Default `0.0000`)
* `discount_total` (NUMERIC(19, 4), Not Null, Default `0.0000`)
* `total` (NUMERIC(19, 4), Not Null, Default `0.0000`): Net invoice value.
* `status` (VARCHAR(50), Not Null, Default `'completed'`): Completed, Refunded, or Cancelled.
* `version` (INTEGER, Not Null, Default `1`)
* `created_at` (TIMESTAMP WITH TIME ZONE, Not Null)
* `updated_at` (TIMESTAMP WITH TIME ZONE, Not Null)

---

## 5. Sync Event Store & Outbox Specifications

### events (Event Store)
* `id` (UUID, Primary Key): Event UUID.
* `type` (VARCHAR(255), Not Null): Action name (e.g. `'SaleCompleted'`).
* `aggregate_id` (UUID, Not Null): Target aggregate ID.
* `aggregate_type` (VARCHAR(255), Not Null): Target aggregate class (e.g. `'Sale'`).
* `payload` (JSONB, Not Null): Immutable details payload.
* `metadata` (JSONB, Not Null): Audit parameters (device, operator, timestamps).
* `server_sequence` (BIGSERIAL / BIGINT, Not Null): Sequential watermark tracker.
* `occurred_at` (TIMESTAMP WITH TIME ZONE, Not Null, Default `NOW()`): Creation timestamp.

### outbox (Outbox Queue)
* `id` (UUID, Primary Key): Outbox transaction UUID.
* `tenant_id` (UUID, Foreign Key -> tenants.id, Nullable): Scoping.
* `aggregate_id` (UUID, Not Null): Target aggregate.
* `aggregate_type` (VARCHAR(255), Not Null)
* `event_type` (VARCHAR(255), Not Null)
* `payload` (JSONB, Not Null)
* `state` (VARCHAR(50), Not Null, Default `'PENDING'`): Pending, Processed, or Failed.
* `error` (TEXT, Nullable): Failure stack trace details.
* `created_at` (TIMESTAMP WITH TIME ZONE, Not Null, Default `NOW()`)
* `processed_at` (TIMESTAMP WITH TIME ZONE, Nullable)
