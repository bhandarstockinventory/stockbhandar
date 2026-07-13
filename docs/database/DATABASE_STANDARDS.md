# Retail OS V2 Database Standards

This document establishes the permanent, non-negotiable standards for database structure, types, formatting, and operations. All future schema migrations must conform to these rules. Any changes to this document require an ADR and explicit approval.

---

## 1. Naming Conventions
* **Table Names**: All table names must be plural and snake_case (e.g. `purchase_orders`, `sale_items`).
* **Column Names**: All column names must be snake_case in the database (e.g. `tenant_id`, `created_at`) and camelCase in application code ORM bindings.
* **Primary Key**: Every table must use a single primary key column named exactly `id`.
* **Foreign Keys**: Foreign keys must follow the pattern `singular_table_name_id` (e.g. `product_id`, `customer_id`).
* **Indexes**: Index names must be prefixed with `idx_` followed by the table name and the columns indexed (e.g. `idx_products_sku`).

---

## 2. UUID Policy
* **Business Entities**: All business entities (such as tenants, users, products, sales, customers, suppliers, locations, purchase orders, expenses, and cash sessions) must use UUID v4 strings for primary keys (`uuid("id").primaryKey()`) and matching foreign keys.
* **System Identifiers**: Technical system columns representing database execution sequences or sequencing watermarks (such as `server_sequence`, `event_sequence`, `job_id`) must remain numeric (`SERIAL`, `BIGINT`, or `BIGSERIAL`).
* **Identity Ownership**: The application/domain layer owns UUID generation. The database accepts externally supplied UUIDs and does not rely on database-generated defaults.

---

## 3. Money Policy
* **Data Type**: All financial monetary values must use the `NUMERIC(19, 4)` data type to guarantee absolute precision and eliminate floating-point rounding errors.
* **Currency Isolation**: Any financial ledger or payment table must include an ISO 4217 currency code column (e.g., `currency VARCHAR(3)` defaulting to `'INR'`).
* **Numeric Restrictions**: Float and double precision types are strictly forbidden for pricing, tax, or discount values.

---

## 4. Quantity Policy
* **Data Type**: Product inventory quantities must use the `NUMERIC(19, 4)` data type.
* **Measurement Support**: This precision must support fractional unit measurements (such as kilograms, liters, meters, or pieces).

---

## 5. Timestamp Policy
* **Timezone Rules**: All timezone timestamps must be saved in **UTC** at the database and application levels.
* **Data Type**: Columns utilize PostgreSQL `timestamp` with timezone (e.g. `timestamp("occurred_at", { withTimezone: true })`).
* **Local Conversions**: Local timezone conversions are executed strictly at the presentation/display layer using the business store configuration.

---

## 6. Soft Delete Policy
* **Lifecycle Gating**: Entities referencing historical records must use soft delete (`deleted_at` timestamp with timezone, nullable).
* **Hard Deletes Forbidden**: Products, customers, suppliers, categories, brands, locations/warehouses, and users must never be hard-deleted.
* **Financial Ledger Immutability**: Transactions (Sales, Payments, Expenses, Stock Movements, Journal Entries, and Events) must never be deleted or soft-deleted. Reversals must occur through new reversing transaction rows (e.g., refunds, credit notes, or stock adjustments).

---

## 7. Version Policy
* **Optimistic Locking**: Every aggregate-backed table must contain a `version` column (`INTEGER` defaulting to `1`) to support optimistic concurrency checks.
* **Aggregate Tables Included**: `products`, `customers`, `sales`, `purchase_orders`, `goods_receipts`.

---

## 8. Multi-Tenant Scoping
* **Tenant Isolation**: Every tenant-scoped table must contain a `tenant_id` UUID column referencing `tenants.id`.
* **Store Scoping**: Operational tables (Sales, Payments, GRNs, Stock Levels) must additionally contain a `store_id` UUID column to restrict cashier and store manager queries.

---

## 9. Index Policy
* **Foreign Keys**: Every foreign key column must have a lookup index.
* **Unique Constraints**: Unique indices are required for SKU (`tenant_id`, `sku`), Barcodes (`tenant_id`, `barcode`), Phone (`tenant_id`, `phone`), and GSTIN (`tenant_id`, `gstin`).
* **Watermarks**: Synchronous sequencing or watermark columns must be indexed.

---

## 10. Migration Safety Policy
* **No Data Loss**: Destructive migrations are strictly forbidden. Running `DROP COLUMN` or `DROP TABLE` on active production tables is barred.
* **Compatibility Columns**: Use temporary columns during migrations. Old columns can be deprecated and removed only after data verification is complete.
