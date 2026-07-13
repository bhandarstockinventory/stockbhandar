# Phase 8 â€” Repository Audit Report

## Repository Audit

### 1. Postgres Repositories
- **Status**: **BROKEN**
- **Root Cause**: 
  - `PgProductRepository.save()` and `PgSaleRepository.save()` throw deprecation errors, preventing direct writes from command handlers.
  - They rely on `upsertSnapshot()` which is only invoked by the sync replication service.

### 2. Dexie Repositories
- **Status**: **PARTIAL**
- **Root Cause**:
  - `DexieProductRepository`, `DexieSaleRepository`, and `DexieCustomerRepository` are implemented correctly and use outbox transactions.
  - However, they are bypassed by the React UI (except for Customer).
