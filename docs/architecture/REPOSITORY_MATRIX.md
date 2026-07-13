# Retail OS V2 Repository Matrix

This document defines the repository interfaces, logical scoping boundaries, soft delete rules, and implementation targets across both PostgreSQL and SQLite persistence layers.

---

## 1. Repository Interface Contracts
All data access must occur through explicit repositories. Direct database access via Prisma, Drizzle, or raw SQL queries is forbidden in application services and UI handlers.

### A. IProductRepository
```typescript
interface IProductRepository {
  findById(id: string, tenantId: string): Promise<Product | null>;
  findByBarcode(barcode: string, tenantId: string): Promise<Product | null>;
  save(product: Product, tenantId: string): Promise<void>;
  list(tenantId: string, filters: ProductFilters): Promise<Paginated<Product>>;
}
```

### B. ISaleRepository
```typescript
interface ISaleRepository {
  findById(id: string, tenantId: string): Promise<Sale | null>;
  save(sale: Sale, tenantId: string): Promise<void>;
  list(tenantId: string, filters: SaleFilters): Promise<Paginated<Sale>>;
}
```

### C. ICustomerRepository
```typescript
interface ICustomerRepository {
  findById(id: string, tenantId: string): Promise<Customer | null>;
  findByPhone(phone: string, tenantId: string): Promise<Customer | null>;
  save(customer: Customer, tenantId: string): Promise<void>;
}
```

---

## 2. Core Persistence Rules

### A. Tenant Scoping Enforcement
No repository query may execute without applying a tenant scope filter. This is enforced at compilation or base-class query builders:
```typescript
// PgProductRepository.ts
const result = await this.db.select()
  .from(products)
  .where(
    and(
      eq(products.id, id),
      eq(products.tenantId, tenantId), // MANDATORY
      eq(products.isDeleted, false)   // SOFT DELETE CHECK
    )
  );
```

### B. Soft Delete Constraint
Entities like `Product`, `Customer`, and `User` are never hard deleted from database tables. Instead, repositories implement a soft delete flag:
* `is_deleted` (Boolean) column set to `TRUE` upon delete commands.
* All read operations automatically filter out records where `is_deleted` is true.

---

## 3. Cloud (Postgres) vs. Client (SQLite) Mapping
Because the system runs offline-first, repositories are implemented twice (once for Cloud API via Drizzle Postgres, once for Mobile/Web via SQLite/Dexie):

| Feature | PostgreSQL Implementation | SQLite/IndexedDB Implementation |
| :--- | :--- | :--- |
| **ORM / Driver** | Drizzle ORM / `pg` client | Expo SQLite / absurd-sql wrapper |
| **UUID Keys** | Native `UUID` columns | `TEXT` columns |
| **Decimals** | `DECIMAL(12,2)` / Numeric |Scaled `INTEGER` (cents) / `REAL` |
| **Transactions** | Postgres transactions (`db.transaction()`) | SQLite transactions (`db.transaction()`) |
| **JSON columns** | Native `JSONB` columns | Stringified `TEXT` (parsed at hydration) |
| **Deleted Flag** | Logical `is_deleted` column | Logical `is_deleted` column |
