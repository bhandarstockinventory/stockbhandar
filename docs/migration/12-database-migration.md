# 12. Database Migration Plan

Moving from raw SQL schema management to Drizzle ORM, and implementing Tenant Isolation guarantees.

## 1. Schema Evolutions Required (V1 to V2)

| Table | Current State | Target State | Breaking? | Reason |
| :--- | :--- | :--- | :--- | :--- |
| `businesses` | `id` (Serial) | `id` (UUID), `sequence_number` | Yes | UUIDs prevent enumeration; Sequence Numbers enable delta sync. |
| `products` | Stock is a mutable integer | Stock is calculated; Table has `is_deleted` | No | Soft-deletes prevent breaking historical offline sales. |
| `customers` | `total_due` is a mutable decimal | `total_due` is a calculated view/sum of ledgers | Yes | Event-sourcing financial debt for auditability. |
| `sync_queue` | Mobile SQLite only | Mobile SQLite + `idempotency_key` | No | Prevents double-processing of offline sales on network retry. |

## 2. Migration Strategy (Zero Downtime)

### Step 1: Introduce Drizzle ORM (Read-Only)
- Define the Drizzle schemas in `@app/database` to match the *exact* current PostgreSQL schema.
- Deploy. The Express app continues writing via raw SQL (`pg`), but we can begin reading via Drizzle in new Application Services.

### Step 2: Drizzle ORM (Write)
- Swap the Repository implementations (from Plan 06) to use Drizzle for `INSERT`/`UPDATE` operations instead of raw SQL.
- Monitor for transaction lock issues or performance degradation.

### Step 3: Implement Soft Deletes & UUIDs
- Write a standard PostgreSQL migration script (e.g., `ALTER TABLE products ADD COLUMN is_deleted BOOLEAN DEFAULT FALSE`).
- Update the `ProductRepository` to always append `WHERE is_deleted = false`.
- *Rollback:* Safe. Dropping the column or ignoring it reverts behavior.

### Step 4: Implement Event-Sourced Ledgers (Data Migration)
- **Problem:** `customers.total_due` is currently a static number. We need it to be event-sourced.
- **Migration Script:**
  1. Create `customer_ledgers` table.
  2. For every customer where `total_due > 0`, insert a single `OPENING_BALANCE` record into `customer_ledgers` matching that amount.
  3. Update `SaleService` to insert into `customer_ledgers` instead of updating `customers.total_due`.
- *Rollback:* If it fails, rely on the old `total_due` column. Do not drop `total_due` for 6 months.

## 3. Tenant Scoping Enforcement
- Currently, `business_id` is manually added to queries.
- **Target:** Drizzle allows RLS (Row Level Security) or application-level query interception. We will implement a Drizzle wrapper in `@app/database` that automatically injects `.where(eq(table.businessId, ctx.tenantId))` for every query.
