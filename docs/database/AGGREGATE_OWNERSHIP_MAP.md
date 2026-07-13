# Retail OS V2 Aggregate Ownership Map

This document establishes the official Domain-Driven Design (DDD) aggregate boundaries and their mappings to database tables, commands, events, and transactional scopes.

---

## 1. Catalog & Product Domain

### Aggregate: Catalog Product
* **Owned Tables**: `products`, `product_variants`, `variant_attributes`, `product_barcodes`
* **Value Objects**:
  - `SKU` (checks formatting and unique tenant index constraints).
  - `Barcode` (validates checksums).
  - `WeightUnit` / `VolumeUnit` (validates abbreviation constraints).
* **Invariants**:
  - A Product must have at least one ProductVariant (the default variant for products without custom attributes).
  - Every ProductVariant must have a unique SKU within the tenant scope.
  - Every Barcode must be unique within the tenant scope.
* **Commands**: `CreateProduct`, `UpdateProductDetails`, `AddVariant`, `ArchiveProduct`.
* **Events Emitted**: `ProductCreated`, `ProductUpdated`, `VariantAdded`, `ProductArchived`.
* **Repositories**: `ProductRepository`.
* **Projections**: `ProductCatalogProjection` (FTS database query indexing).
* **External Dependencies**: Category, Brand, Unit.
* **Conflict Policy**: Server Wins (concurrency resolved via `version` optimistic lock).
* **Transaction Boundary**: Single database transaction covering the product header and variant rows.

---

### Aggregate: Pricing Matrix
* **Owned Tables**: `price_lists`, `price_rules`, `variant_prices`
* **Value Objects**:
  - `Money` (enforces `NUMERIC(19, 4)` and ISO 4217 currency checks).
* **Invariants**:
  - A Variant Price must associate with an active Price List.
  - A Price Rule must specify active date ranges (`effective_from` to `effective_to`).
* **Commands**: `CreatePriceList`, `SetVariantPrice`, `DefinePriceRule`.
* **Events Emitted**: `PriceListCreated`, `PriceAdjusted`, `PriceRuleActivated`.
* **Repositories**: `PriceRepository`.
* **Projections**: `ActivePriceListProjection`.
* **Conflict Policy**: Last Write Wins (LWW).
* **Transaction Boundary**: Scoped to the `price_list_id` and variant price mapping.

---

### Aggregate: Tax Profile
* **Owned Tables**: `tax_categories`, `tax_rules`, `tax_jurisdictions`
* **Value Objects**:
  - `TaxRatePercentage` (enforces 0-100 decimal range).
* **Invariants**:
  - Tax calculations must evaluate rules matching client state and location jurisdictions.
* **Commands**: `CreateTaxCategory`, `AddTaxRule`, `UpdateTaxRate`.
* **Events Emitted**: `TaxCategoryCreated`, `TaxRuleAdded`, `TaxRateUpdated`.
* **Repositories**: `TaxRepository`.
* **Projections**: `TaxRateLookupProjection`.
* **Conflict Policy**: Server Wins.
* **Transaction Boundary**: Scoped to the `tax_category_id`.

---

## 2. Store & Inventory Domain

### Aggregate: Inventory WMS
* **Owned Tables**: `inventory_transactions`, `stock_movements`, `stock_reservations`
* **Value Objects**:
  - `Quantity` (enforces `NUMERIC(19, 4)` precision).
  - `BatchNumber` (supports pharmaceutical/lot identification).
* **Invariants**:
  - The calculated sum of stock movements must never fall below zero for physical items where `track_inventory` is active.
  - Stock Reservations must follow lifecycle transitions:
    `Reserved ──► Allocated ──► Picked ──► Packed ──► Dispatched ──► Released`
  - A stock reservation automatically expires if not allocated within its lease duration.
* **Commands**: `AdjustStock`, `ReserveStock`, `AllocateStock`, `ReleaseReservation`.
* **Events Emitted**: `StockAdjusted`, `StockReserved`, `StockAllocated`, `StockReleased`.
* **Repositories**: `InventoryRepository`.
* **Projections**: `StockLevelProjection` (`stock_levels` table).
* **Conflict Policy**: Merge Summation (Delta changes are applied sequentially, preventing key collisions).
* **Transaction Boundary**: Transaction covers the stock movement insertion and atomic level increment.

---

### Aggregate: Stock Transfer
* **Owned Tables**: `stock_transfers`, `stock_transfer_items`
* **Invariants**:
  - Source and destination locations must be active and distinct.
  - Items in transit must be deducted from the source location and tracked in a virtual transit location.
* **Commands**: `RequestTransfer`, `DispatchTransfer`, `ReceiveTransfer`.
* **Events Emitted**: `TransferRequested`, `TransferDispatched`, `TransferReceived`.
* **Repositories**: `StockTransferRepository`.
* **Projections**: `TransitStockProjection`.
* **Conflict Policy**: Server Wins.
* **Transaction Boundary**: Scoped to `stock_transfer_id`.

---

## 3. Store Operational Domain

### Aggregate: Register Shift Session
* **Owned Tables**: `registers`, `pos_sessions`, `register_cash_counts`
* **Value Objects**:
  - `CashDenominations` (json-structured verification of drawer cash notes).
* **Invariants**:
  - A physical Register can only have one active `pos_sessions` row status `'OPEN'` at any time.
  - Cash drawers must balance physical cash counts against expected values during safe drops and closures.
* **Commands**: `OpenSession`, `LogSafeDrop`, `CloseSession`.
* **Events Emitted**: `SessionOpened`, `SafeDropLogged`, `SessionClosed`.
* **Repositories**: `POSSessionRepository`.
* **Projections**: `RegisterShiftSummaryProjection`.
* **Conflict Policy**: Client Wins.
* **Transaction Boundary**: Scoped to `pos_session_id`.

---

### Aggregate: Store POS Sale
* **Owned Tables**: `sales`, `sale_items`
* **Value Objects**:
  - `LineItem` (maps variant quantities and unit prices).
* **Invariants**:
  - A Sale cannot be modified once completed (voiding or returns generate reversing transactions).
  - Calculations for item subtotals, discounts, taxes, and grand totals must match line totals.
* **Commands**: `DraftSale`, `CompleteSale`, `VoidSale`.
* **Events Emitted**: `SaleDrafted`, `SaleCompleted`, `SaleVoided`.
* **Repositories**: `SaleRepository`.
* **Projections**: `POSSalesSummaryProjection`.
* **Conflict Policy**: Client Wins (idempotency key verification).
* **Transaction Boundary**: Single transaction covering sales header and lines.

---

### Aggregate: Invoice & Payment Settlement
* **Owned Tables**: `invoices`, `payments`, `payment_allocations`
* **Invariants**:
  - Payment allocations decouple invoices from payment records, supporting split payments and multi-invoice settlement.
  - An invoice is marked `PAID` only when the sum of its allocated payment amounts matches or exceeds the total due.
* **Commands**: `GenerateInvoice`, `RecordPayment`, `AllocatePayment`.
* **Events Emitted**: `InvoiceGenerated`, `PaymentRecorded`, `PaymentAllocated`.
* **Repositories**: `BillingRepository`.
* **Projections**: `ReceivablesLedgerProjection`.
* **Conflict Policy**: Server Wins.
* **Transaction Boundary**: Transaction covers payment registration and allocation linkages.

---

## 4. CRM & Customer Domain

### Aggregate: Customer Registry
* **Owned Tables**: `customers`, `customer_ledger`, `loyalty_transactions`
* **Invariants**:
  - Total Outstanding credit balance must match the sum of immutable `customer_ledger` entries.
  - Debit charges are blocked if they exceed the customer's credit limit.
* **Commands**: `RegisterCustomer`, `ChargeCredit`, `ReceiveCustomerPayment`.
* **Events Emitted**: `CustomerRegistered`, `CreditCharged`, `PaymentCredited`.
* **Repositories**: `CustomerRepository`.
* **Projections**: `CustomerCreditSummaryProjection`.
* **Conflict Policy**: Server Wins (optimistic version locks).
* **Transaction Boundary**: Scoped to `customer_id` ledger entries.

---

## 5. Procurement Domain

### Aggregate: Purchase Order
* **Owned Tables**: `purchase_orders`, `purchase_order_items`
* **Invariants**:
  - Purchase Orders require authorization approvals before transitioning to vendor dispatch statuses.
* **Commands**: `DraftPO`, `ApprovePO`, `CancelPO`.
* **Events Emitted**: `PODrafted`, `POApproved`, `POCancelled`.
* **Repositories**: `PORepository`.
* **Projections**: `PendingProcurementProjection`.
* **Conflict Policy**: Server Wins.
* **Transaction Boundary**: Scoped to `purchase_order_id`.

---

### Aggregate: Goods Receipt (GRN)
* **Owned Tables**: `goods_receipts`, `goods_receipt_items`
* **Invariants**:
  - Received quantities must be checked against PO configurations, logging discrepancy items separately.
* **Commands**: `VerifyGRN`, `LogGRNDiscrepancy`.
* **Events Emitted**: `GRNCompleted`, `GRNDiscrepancyLogged`.
* **Repositories**: `GRNRepository`.
* **Projections**: `GRNHistoryProjection`.
* **Conflict Policy**: Server Wins.
* **Transaction Boundary**: Covers GRN items and associated stock movement insertions.

---

## 6. Financial & Accounting Domain

### Aggregate: General Ledger Book
* **Owned Tables**: `ledger_accounts`, `journals`, `ledger_entries`, `posting_rules`, `fiscal_periods`
* **Invariants**:
  - Debits must balance credits exactly for every Journal entry transaction:
    $$\sum \text{Debits} = \sum \text{Credits}$$
  - Posting entries are blocked if the transaction date falls within a closed `fiscal_periods` range.
* **Commands**: `OpenFiscalPeriod`, `PostJournal`, `CloseFiscalPeriod`.
* **Events Emitted**: `PeriodOpened`, `JournalPosted`, `PeriodClosed`.
* **Repositories**: `AccountingRepository`.
* **Projections**: `TrialBalanceProjection`, `ProfitLossProjection`, `BalanceSheetProjection`.
* **Conflict Policy**: Server Wins.
* **Transaction Boundary**: Scoped to the atomic `journal_id` debits and credits rows.

---

## 7. Platform Infrastructure Domain

### Aggregate: Print Engine
* **Owned Tables**: `print_templates`, `print_jobs`, `printers`
* **Commands**: `RegisterPrinter`, `QueuePrintJob`, `UpdatePrintStatus`.
* **Events Emitted**: `PrinterRegistered`, `PrintJobQueued`, `PrintJobCompleted`.
* **Repositories**: `PrintRepository`.
* **Projections**: `ActivePrintQueueProjection`.
* **Transaction Boundary**: Scoped to `print_job_id`.

---

### Aggregate: Data Exchange (Imports/Exports)
* **Owned Tables**: `import_jobs`, `import_row_errors`, `export_jobs`
* **Commands**: `StartImport`, `LogImportError`, `StartExport`.
* **Events Emitted**: `ImportStarted`, `ImportFailed`, `ExportCompleted`.
* **Repositories**: `DataExchangeRepository`.
* **Projections**: `JobTelemetryProjection`.
* **Transaction Boundary**: Scoped to the exchange job ID.

---

### Aggregate: Workflow Controller
* **Owned Tables**: `workflows`, `workflow_steps`, `workflow_transitions`
* **Invariants**:
  - Status updates must transition through defined workflow step configurations.
* **Commands**: `DefineWorkflow`, `TriggerTransition`.
* **Events Emitted**: `WorkflowDefined`, `TransitionCompleted`.
* **Repositories**: `WorkflowRepository`.
* **Projections**: `WorkflowStatusProjection`.
* **Transaction Boundary**: Scoped to the workflow instance ID.
