# Phase 3 â€” Aggregate Verification Report

## Aggregate Audits

### 1. CatalogProduct (Product)
- **Status**: **PARTIAL**
- **Validation**: Enforces name and barcode presence.
- **Invariants**: Multiple barcodes can exist, but only one primary.
- **Events**: Emits `CatalogProductCreated`, `BarcodeAddedToProduct`, `PriceAddedToProduct`, `CatalogProductUpdated`.
- **Drift**: Usecase publishes `ProductCreated`, while aggregate uses `CatalogProductCreated`. Direct save throws exception on backend.

### 2. Sale
- **Status**: **PARTIAL**
- **Validation**: Enforces payment completion before finalizing.
- **Invariants**: Cannot modify a completed/voided/refunded sale.
- **Events**: Emits `SaleDraftCreated`, `PaymentAddedToSale`, `SaleSuspended`, `SaleCompleted`.
- **Drift**: UI completely bypasses this aggregate during checkout.

### 3. StockMovement / StockItem (Inventory)
- **Status**: **PARTIAL**
- **Validation**: Enforces positive quantities.
- **Invariants**: Enforces negative stock prevention policy (if configured).
- **Events**: Emits `StockReceived`, `StockAdjusted`.
- **Drift**: Bypassed by UI. No backend sync handler projects stock events to the PG database.

### 4. Customer
- **Status**: **PASS**
- **Validation**: Enforces name and unique phone.
- **Invariants**: Tracks loyalty status.
- **Events**: Emits `CustomerCreated`, `CustomerUpdated`.

### 5. Supplier, PurchaseOrder, GoodsReceipt
- **Status**: **BROKEN**
- **Drift**: Bypasses `AggregateRoot` pattern, does not emit domain events, and has no outbox/sync capabilities.

### 6. Register, Session, Tax, Payment, Return, Transfer, Stock Count
- **Status**: **MISSING**
- **Drift**: Not implemented as domain aggregates.
