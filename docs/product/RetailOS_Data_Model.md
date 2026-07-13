# Retail OS V2 Data Model Specification

This specification defines the physical database schemas for Retail OS V2. The architecture utilizes PostgreSQL as the primary multi-tenant cloud storage ledger (orchestrated via Drizzle ORM) and SQLite as the local client-side offline database. All tables, field types, primary/foreign keys, indexes, and synchronization attributes are defined below.

---

## 1. Entity Relationship Diagram

```text
  +------------------+          +------------------+
  |     tenants      |◄─────────┤    businesses    |
  +--------┬---------+          +------------------+
           │
           ├────────────────────────────┬────────────────────────────┐
           ▼                            ▼                            ▼
  +------------------+         +------------------+         +------------------+
  |      users       |         |     products     |         |    customers     |
  +--------┬---------+         +--------┬---------+         +--------┬---------+
           │                            │                            │
           ▼                            ▼                            ▼
  +------------------+         +------------------+         +------------------+
  |   pos_sessions   |         |   stock_moves    |         |  customer_ledger |
  +--------┬---------+         +------------------+         +------------------+
           │
           ▼
  +------------------+         +------------------+         +------------------+
  |      sales       |◄────────┤    sale_items    |────────►|    tax_rates     |
  +--------┬---------+         +------------------+         +------------------+
           │
           ▼
  +------------------+
  |  sale_payments   |
  +------------------+
```

---

## 2. Core Relational Constraints
* **Tenant Isolation**: Every table except global system logs must contain a `tenant_id` column.
* **UUID Primary Keys**: All records use UUID v4 strings for primary identifiers. This enables offline clients to generate unique keys before pushing to the cloud database.
* **Precise Decimals**: Financial amounts use `DECIMAL(12, 2)` or integer-based subunit formatting. Quantities use `DECIMAL(12, 4)` to support bulk and fractional metrics.
* **Timestamps**: All timestamps are stored as `BIGINT` milliseconds (Epoch time) to ensure cross-database compatibility between SQLite, IndexedDB, and Postgres without timezone translation anomalies.

---

## 3. Database Schema Definitions (Table by Table)

### A. tenants
* **id** (UUID, PK): Unique tenant namespace.
* **business_name** (VARCHAR(255)): Commercial name.
* **plan_tier** (VARCHAR(50)): `STARTER` | `GROWTH` | `ENTERPRISE`.
* **status** (VARCHAR(50)): `ACTIVE` | `SUSPENDED` | `ARCHIVED`.
* **created_at** (BIGINT): Epoch millisecond timestamp.
* **updated_at** (BIGINT): Epoch millisecond timestamp.
* *Indexes*:
  - `idx_tenants_status` ON (`status`)

### B. businesses
* **id** (UUID, PK): Unique business ID.
* **tenant_id** (UUID, FK -> tenants.id): Scoping identifier.
* **gstin** (VARCHAR(15)): Indian GST Registration number.
* **state_code** (VARCHAR(2)): Two-digit state code (e.g., "27" for Maharashtra) used for SGST/CGST vs IGST checks.
* **address** (TEXT)
* **created_at** (BIGINT)
* **updated_at** (BIGINT)

### C. stores & warehouses (locations)
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **name** (VARCHAR(100)): e.g. "Mumbai Warehouse", "Main Counter".
* **type** (VARCHAR(50)): `INTERNAL` | `SUPPLIER` | `TRANSIT` | `LOSS`.
* **address** (TEXT)
* **is_active** (BOOLEAN): Defaults to TRUE.
* *Indexes*:
  - `idx_locations_tenant_type` ON (`tenant_id`, `type`)

### D. users
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **name** (VARCHAR(150))
* **email** (VARCHAR(255), Unique per tenant)
* **password_hash** (VARCHAR(255))
* **role** (VARCHAR(50)): `SUPER_ADMIN` | `OWNER` | `STORE_MANAGER` | `CASHIER` | `INVENTORY_MANAGER` | `ACCOUNTANT`.
* **is_active** (BOOLEAN): Defaults to TRUE.
* **created_at** (BIGINT)

### E. tax_profiles (taxrates)
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **name** (VARCHAR(50)): e.g., "GST 18%".
* **rate_percent** (DECIMAL(5,2)): Tax percentage.
* **is_gst_compliant** (BOOLEAN): AutoCGST/SGST splitting indicator.
* **created_at** (BIGINT)

### F. products
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **name** (VARCHAR(255))
* **sku** (VARCHAR(100))
* **cost_price** (DECIMAL(12,2))
* **retail_price** (DECIMAL(12,2))
* **tax_profile_id** (UUID, FK -> tax_profiles.id)
* **hsn_code** (VARCHAR(10)): Harmonized System of Nomenclature code.
* **track_inventory** (BOOLEAN)
* **reorder_level** (DECIMAL(12,4))
* **status** (VARCHAR(50)): `DRAFT` | `ACTIVE` | `ARCHIVED`.
* **created_at** (BIGINT)
* **updated_at** (BIGINT)
* *Indexes*:
  - `idx_products_sku` UNIQUE ON (`tenant_id`, `sku`)
  - `idx_products_status` ON (`tenant_id`, `status`)

### G. product_barcodes
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **product_id** (UUID, FK -> products.id)
* **barcode** (VARCHAR(100)): Scannable string.
* *Indexes*:
  - `idx_barcodes_lookup` UNIQUE ON (`tenant_id`, `barcode`)

### H. stock_moves
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **product_id** (UUID, FK -> products.id)
* **source_location_id** (UUID, FK -> locations.id)
* **destination_location_id** (UUID, FK -> locations.id)
* **quantity** (DECIMAL(12,4))
* **reason** (VARCHAR(50)): `STOCK_IN` | `POS_SALE` | `SALE_RETURN` | `GODOWN_TRANSFER` | `AUDIT_ADJUSTMENT`.
* **created_at** (BIGINT)
* *Indexes*:
  - `idx_stock_ledger` ON (`tenant_id`, `product_id`, `created_at`)

### I. pos_sessions
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **store_id** (UUID, FK -> locations.id)
* **cashier_id** (UUID, FK -> users.id)
* **opening_cash** (DECIMAL(12,2))
* **closing_cash** (DECIMAL(12,2))
* **status** (VARCHAR(50)): `OPEN` | `CLOSED` | `RECONCILED`.
* **opened_at** (BIGINT)
* **closed_at** (BIGINT)

### J. sales
* **id** (UUID, PK): Client-generated local ID.
* **tenant_id** (UUID, FK -> tenants.id)
* **store_id** (UUID, FK -> locations.id)
* **session_id** (UUID, FK -> pos_sessions.id)
* **user_id** (UUID, FK -> users.id)
* **customer_id** (UUID, FK -> customers.id, Nullable)
* **status** (VARCHAR(50)): `DRAFT` | `SUSPENDED` | `COMPLETED` | `RETURNED` | `VOIDED`.
* **subtotal** (DECIMAL(12,2))
* **discount_total** (DECIMAL(12,2))
* **tax_total** (DECIMAL(12,2))
* **grand_total** (DECIMAL(12,2))
* **created_at** (BIGINT)
* *Indexes*:
  - `idx_sales_session` ON (`tenant_id`, `session_id`)
  - `idx_sales_customer` ON (`tenant_id`, `customer_id`)

### K. sale_items
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **sale_id** (UUID, FK -> sales.id)
* **product_id** (UUID, FK -> products.id)
* **quantity** (DECIMAL(12,4))
* **unit_price** (DECIMAL(12,2)): Locked retail price at sale.
* **cost_price** (DECIMAL(12,2)): Locked cost price at sale.
* **discount_amount** (DECIMAL(12,2))
* **tax_rate_percent** (DECIMAL(5,2))
* **tax_amount** (DECIMAL(12,2))
* **hsn_code** (VARCHAR(10))

### L. sale_payments
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **sale_id** (UUID, FK -> sales.id)
* **method** (VARCHAR(50)): `CASH` | `CARD` | `UPI` | `CUSTOMER_ACCOUNT` (Credit).
* **amount** (DECIMAL(12,2))
* **created_at** (BIGINT)

### M. customers
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **name** (VARCHAR(150))
* **phone** (VARCHAR(15))
* **credit_limit** (DECIMAL(12,2))
* **total_due** (DECIMAL(12,2)): Denormalized current credit balance.
* **loyalty_points** (INTEGER)
* **status** (VARCHAR(50)): `LEAD` | `CUSTOMER` | `INACTIVE`.
* *Indexes*:
  - `idx_customers_phone` UNIQUE ON (`tenant_id`, `phone`)

### N. customer_ledger
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **customer_id** (UUID, FK -> customers.id)
* **type** (VARCHAR(50)): `DEBIT` (Credit sale increase) | `CREDIT` (Repayment).
* **amount** (DECIMAL(12,2))
* **reference_type** (VARCHAR(50)): `POS_SALE` | `KHATA_PAYMENT` | `SALE_RETURN`.
* **reference_id** (UUID): UUID of corresponding record.
* **created_at** (BIGINT)
* *Indexes*:
  - `idx_cust_ledger_history` ON (`tenant_id`, `customer_id`, `created_at`)

### O. suppliers
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **company_name** (VARCHAR(255))
* **gstin** (VARCHAR(15))
* **total_outstanding** (DECIMAL(12,2))
* **is_active** (BOOLEAN)

### P. purchases (Purchase Orders & Bills)
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **supplier_id** (UUID, FK -> suppliers.id)
* **status** (VARCHAR(50)): `DRAFT` | `APPROVED` | `ORDERED` | `RECEIVED` | `CLOSED`.
* **subtotal** (DECIMAL(12,2))
* **gst_total** (DECIMAL(12,2))
* **grand_total** (DECIMAL(12,2))
* **created_at** (BIGINT)

### Q. purchase_items
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **purchase_id** (UUID, FK -> purchases.id)
* **product_id** (UUID, FK -> products.id)
* **quantity_ordered** (DECIMAL(12,4))
* **quantity_received** (DECIMAL(12,4))
* **unit_cost** (DECIMAL(12,2))
* **tax_rate_percent** (DECIMAL(5,2))
* **tax_amount** (DECIMAL(12,2))

### R. expenses
* **id** (UUID, PK)
* **tenant_id** (UUID, FK -> tenants.id)
* **category** (VARCHAR(50)): `RENT` | `SALARIES` | `UTILITIES` | `TEA_COFFEE` | `MISC`.
* **amount** (DECIMAL(12,2))
* **payment_method** (VARCHAR(50))
* **session_id** (UUID, Nullable)
* **created_at** (BIGINT)

---

## 4. SQLite / Offline Schema Constraints
On client-side mobile SQLite databases:
1. **No Real Foreign Key Enforcement**: SQLite is run with `PRAGMA foreign_keys = OFF` during sync merging to avoid order-of-operation constraints. Referential integrity is validated at the application service level.
2. **Simplified Numeric Storage**: SQLite stores `DECIMAL(12, 2)` as `REAL` (floating point) or `INTEGER` cents. To avoid float rounding errors, SQLite uses string serialization or scales integers by $10,000$ (basis points) for math.
3. **No Array/JSON Types**: Collections like barcodes or item details are stored as JSON strings in `TEXT` columns and parsed dynamically in repository mappings.
4. **Sync Syncing Columns**: Every table on SQLite has an additional column `sync_status` (`'PENDING'` | `'SYNCED'`) and `local_created_at`.
