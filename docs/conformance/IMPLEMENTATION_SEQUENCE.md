# Retail OS V2 Implementation Recovery Sequence

This specification defines the step-by-step engineering sequence to execute the platform recovery. Each step must be completed, verified, and certified before moving to the next.

---

## Recovery Step 01: Core Database Schema Recovery
* **Goal**: Refactor the database schema to eliminate integer-based primary/foreign keys and enforce UUIDs.
* **Prerequisites**: Phase 1 Architecture Freeze.
* **Files**:
  - `packages/database/src/schema.ts`
* **Commands**: None (Database refactoring).
* **Aggregates / Entities Affected**: All database entities.
* **Repositories Affected**: None (Types update).
* **Events / Projections**: None.
* **Tests**: Schema migration verification scripts.
* **Expected Output**: Database tables in PostgreSQL and SQLite generated with UUID primary keys and matching UUID foreign keys.
* **Verification**: Verify migrations compile and apply successfully.
* **Exit Criteria**: PostgreSQL and SQLite database instances match schema requirements.

---

## Recovery Step 02: Platform & Identity Foundation
* **Goal**: Implement tenant logical isolation, user registration, authentication hooks, and command idempotency checking.
* **Prerequisites**: Step 01.
* **Files**:
  - `packages/platform/src/messaging/CommandBus.ts`
  - `services/api/src/plugins/auth.ts`
* **Commands**: `RegisterUser`, `InviteUser`, `DeactivateUser`.
* **Aggregates**: `User`.
* **Repositories**: `PgUserRepository`.
* **Events**: `UserRegistered`, `UserDeactivated`.
* **Projections**: Active User List.
* **Tests**: Identity and Authentication route unit tests.
* **Expected Output**: Fastify routes reject unauthorized API requests, and the CommandBus successfully catches duplicate commands via Redis.
* **Verification**: Command execution with duplicate idempotency keys returns cached acknowledgment.
* **Exit Criteria**: Identity context certified.

---

## Recovery Step 03: Offline Sync Engine Recovery
* **Goal**: Connect client-side outbox queries and server-side push/pull routes.
* **Prerequisites**: Step 02.
* **Files**:
  - `packages/sync/src/ReplicationEngine.ts`
  - `services/api/src/routes/v2/sync.ts`
  - `services/api/src/services/ReplicationApplicationService.ts`
* **Commands**: `ProcessSyncPush`, `GenerateSyncPull`.
* **Aggregates**: None.
* **Repositories**: `PgSyncRepository`, `DexieUnitOfWork`.
* **Events**: `SyncReconciliationCompleted`.
* **Projections**: Client offline delta tables.
* **Tests**: Sync integration flow test.
* **Expected Output**: Local sync queues push records to `/push` and retrieve updates via `GET /pull?since=x`.
* **Verification**: Simulate client disconnection, queue 5 checkout actions offline, reconnect, and verify that actions are processed by the cloud database and deltas are cleared.
* **Exit Criteria**: Sync Engine certified.

---

## Recovery Step 04: Master Data Recovery
* **Goal**: Refactor product catalog configurations, pricing registers, and tax rate parameters to UUIDs.
* **Prerequisites**: Step 03.
* **Files**:
  - `packages/repositories/src/postgres/PgProductRepository.ts`
  - `packages/repositories/src/postgres/PgTaxRateRepository.ts`
* **Commands**: `CreateProduct`, `UpdateProductDetails`, `AdjustProductPricing`.
* **Aggregates**: `Product`.
* **Repositories**: `PgProductRepository`, `PgTaxRateRepository`.
* **Events**: `ProductCreated`, `ProductPriceAdjusted`.
* **Projections**: Product search index, active price list mapping.
* **Tests**: Catalog unit tests.
* **Expected Output**: Product records upsert and link to tax profiles using UUIDs.
* **Verification**: Catalog query returns valid products with matching GST rates.
* **Exit Criteria**: Master Data certified.

---

## Recovery Step 05: Inventory & WMS Recovery
* **Goal**: Unify Stock Ledger event-sourced summation and repair repository parsing.
* **Prerequisites**: Step 04.
* **Files**:
  - `packages/repositories/src/postgres/PgInventoryRepository.ts`
  - `packages/inventory/src/use-cases/ReceiveStock.ts`
* **Commands**: `ReceiveStock`, `RecordStockAdjustment`, `TransferStockBetweenLocations`.
* **Aggregates**: `StockMovement`.
* **Repositories**: `PgInventoryRepository`.
* **Events**: `StockReceived`, `StockAdjusted`, `StockMoved`.
* **Projections**: Stock level current availability.
* **Tests**: Inventory integration tests.
* **Expected Output**: Stock levels adjust correctly based on calculated ledger moves.
* **Verification**: Execute `RecordStockAdjustment` command, verify that a `stock_movements` row is inserted, and check that current stock is projected correctly.
* **Exit Criteria**: Inventory context certified.

---

## Recovery Step 06: CRM Recovery
* **Goal**: Establish customer credit ledgers (Khata) and credit limit gates.
* **Prerequisites**: Step 05.
* **Files**:
  - `packages/repositories/src/postgres/PgCustomerRepository.ts`
* **Commands**: `RegisterCustomer`, `PostCustomerCreditPayment`.
* **Aggregates**: `Customer`.
* **Repositories**: `PgCustomerRepository`.
* **Events**: `CustomerRegistered`, `KhataDebtIncreased`, `KhataPaymentReceived`.
* **Projections**: Customer Credit Ledger, credit aging.
* **Tests**: Customer credit limit unit tests.
* **Expected Output**: Credit sales block execution if customer's outstanding balance exceeds their credit ceiling.
* **Verification**: Attempt credit checkout that exceeds limit and verify that Command throws `DomainException`.
* **Exit Criteria**: CRM context certified.

---

## Recovery Step 07: POS & Store Checkout Recovery
* **Goal**: Finalize checkout processing, active register shifts, and return flows.
* **Prerequisites**: Step 06.
* **Files**:
  - `packages/sales/src/use-cases/CompleteSale.ts`
* **Commands**: `OpenPOSSession`, `ProcessCheckout`, `ClosePOSSession`, `ProcessSaleReturn`.
* **Aggregates**: `Sale`, `POSSession`.
* **Repositories**: `PgSaleRepository`, `PgSessionRepository`.
* **Events**: `SaleCompleted`, `SaleReturned`, `POSSessionClosed`.
* **Projections**: Daily sales overview, register shift audits.
* **Tests**: POS workflow unit tests.
* **Expected Output**: Checkouts deduct inventory stock, log cash ledger additions, and print thermal receipt bytes.
* **Verification**: Complete checkout and verify that stock is deducted and the cashier session balance increases.
* **Exit Criteria**: POS context certified.

---

## Recovery Step 08: Compliance & Indian Accounting Recovery
* **Goal**: Automate CGST/SGST/IGST splitting, Day Book logs, and General Ledger double-entry bookings.
* **Prerequisites**: Step 07.
* **Files**:
  - `packages/accounting/src/...`
* **Commands**: `RecordExpense`, `PostJournalEntry`.
* **Aggregates**: `Expense`, `JournalEntry`.
* **Repositories**: `PgExpenseRepository`.
* **Events**: `ExpenseRecorded`, `JournalEntryPosted`.
* **Projections**: Day Book, Cash Book, Sales Register, Purchase Register.
* **Tests**: GST calculation and double-entry integration tests.
* **Expected Output**: Sales and purchases split tax percentages correctly based on destination state.
* **Verification**: Inspect Cash Book and General Ledger rows after checkouts.
* **Exit Criteria**: Accounting context certified.

---

## Recovery Step 09: Reports & Dashboards
* **Goal**: Build analytics projections and CA report exports.
* **Prerequisites**: Step 08.
* **Files**:
  - `packages/repositories/src/postgres/PgReportRepository.ts`
* **Commands**: None (Read operations).
* **Aggregates**: None.
* **Repositories**: `PgReportRepository`.
* **Events / Projections**: Dashboard metrics.
* **Tests**: P&L query unit tests.
* **Expected Output**: Profit and Loss queries return data combining sales margins and logged expenses.
* **Verification**: Verify that CA returns (GSTR-1, GSTR-3B) and Tally XML files are formatted correctly.
* **Exit Criteria**: Reports context certified.
