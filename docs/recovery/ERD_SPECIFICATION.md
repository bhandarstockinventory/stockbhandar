# Retail OS V2 Entity Relationship Diagram (ERD)

This document maps the relationships, cardinallity, scopes, and delete cascades of all tables in the database contract.

---

## 1. Mermaid ERD Definition

```mermaid
erDiagram
    tenants ||--o{ businesses : "has (1:N)"
    tenants ||--o{ users : "has (1:N)"
    tenants ||--o{ categories : "has (1:N)"
    tenants ||--o{ brands : "has (1:N)"
    tenants ||--o{ units : "has (1:N)"
    tenants ||--o{ locations : "has (1:N)"
    tenants ||--o{ customers : "has (1:N)"
    tenants ||--o{ suppliers : "has (1:N)"

    businesses ||--o{ users : "scopes (1:N)"
    businesses ||--o{ categories : "scopes (1:N)"
    businesses ||--o{ brands : "scopes (1:N)"
    businesses ||--o{ units : "scopes (1:N)"
    businesses ||--o{ locations : "scopes (1:N)"

    categories ||--o{ products : "categorizes (1:N)"
    brands ||--o{ products : "brands (1:N)"
    units ||--o{ products : "scales (1:N)"
    products ||--o{ product_barcodes : "has (1:N, cascade delete)"
    products ||--o{ product_prices : "has (1:N)"

    locations ||--o{ pos_sessions : "has shifts (1:N)"
    locations ||--o{ sales : "registers sale at (1:N)"
    locations ||--o{ stock_movements : "logs move (1:N)"
    locations ||--o{ stock_levels : "aggregates count (1:N)"

    users ||--o{ pos_sessions : "opens drawer (1:N)"
    users ||--o{ sales : "checkouts (1:N)"

    pos_sessions ||--o{ sales : "contains transaction (1:N)"
    pos_sessions ||--o{ expenses : "pays cost from (1:N)"

    sales ||--o{ sale_items : "contains (1:N, cascade delete)"
    sales ||--o{ payments : "settles with (1:N, cascade delete)"
    products ||--o{ sale_items : "sold as (1:N)"

    customers ||--o{ sales : "buys (1:N)"
    customers ||--o{ customer_ledger : "ledger lines (1:N)"
    sales ||--o{ customer_ledger : "generates credit line (1:1)"

    suppliers ||--o{ purchase_orders : "supplies PO (1:N)"
    suppliers ||--o{ supplier_ledger : "ledger lines (1:N)"
    purchase_orders ||--o{ purchase_order_items : "contains (1:N)"
    purchase_orders ||--o{ goods_receipts : "referenced by (1:N)"
    goods_receipts ||--o{ goods_receipt_items : "contains (1:N)"

    inventory_transactions ||--o{ stock_movements : "details ledger moves (1:N)"
    products ||--o{ stock_movements : "tracks item (1:N)"
```

---

## 2. Integrity Specifications

### A. Cascades & Delete Rules
* **Cascade Delete**:
  - Deleting a `Sale` row automatically executes cascade deletions on `sale_items` and `payments` to prevent orphaned child tables.
  - Deleting a `Product` row automatically executes cascade deletions on `product_barcodes`.
* **Soft Delete Restraints**:
  - Master data records (e.g. `products`, `categories`, `brands`, `locations`, `customers`) enforce soft delete (`deleted_at` is set) rather than database DELETE commands.
  - Repositories automatically append `deleted_at IS NULL` to checkouts.

### B. Tenant Scoping Boundary
* All query runs for business objects must match the tenant index:
  `WHERE tenant_id = <request_tenant_id>`
* Row isolation is enforced on PostgreSQL using RLS (Row-Level Security) policies linking the session settings variable `app.current_tenant_id` to the table column `tenant_id`.

### C. Store & Location Scope
* Frontline POS operators and warehouse workers query operational stock levels and transactions scoped to their active store:
  `WHERE store_id = <assigned_store_id>`
