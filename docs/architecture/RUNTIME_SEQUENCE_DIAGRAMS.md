# Runtime Sequence Diagrams

This document maps the runtime execution sequences for the core business workflows in Retail OS V2.

---

## 1. Point of Sale (POS) Checkout Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant UI as POS UI
    participant Bus as CommandBus
    participant Handler as CompleteSaleHandler
    participant Sale as Sale (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Postgres/SQLite
    participant Outbox as Outbox Queue
    participant EvBus as EventBus
    participant Sub as Downstream Subscribers

    Cashier->>UI: Scan items & click Checkout
    UI->>Bus: Dispatch CompleteSaleCommand
    Bus->>Handler: Route Command
    Handler->>DB: Hydrate Product prices & tax rates
    Handler->>Sale: Complete Checkout
    Sale-->>Handler: Queue SaleCompleted Event
    Handler->>UoW: Register Sale & Outbox entries
    UoW->>DB: Begin Transaction
    UoW->>DB: Write Sale header & items
    UoW->>DB: Write Event Store row
    UoW->>DB: Write Outbox entry
    UoW->>DB: Commit Transaction
    DB-->>UoW: Success Acknowledged
    UoW-->>Handler: Commit Successful
    Handler-->>Bus: Return Success Result
    Bus-->>UI: Return checkout invoice detail
    UI-->>Cashier: Refresh basket & Print Receipt

    Note over Outbox,EvBus: Background Outbox Worker Process
    Outbox->>EvBus: Publish SaleCompleted event
    EvBus->>Sub: Trigger Inventory & Accounting Subscribers
    Sub->>DB: Update Stock Levels & post balanced Journal Entries
```

---

## 2. Purchase Order (PO) Lifecycle Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Manager
    participant UI as Admin Portal
    participant Bus as CommandBus
    participant Handler as DraftPOHandler
    participant PO as PurchaseOrder (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Manager->>UI: Select items & click Send PO
    UI->>Bus: Dispatch DraftPOCommand
    Bus->>Handler: Route Command
    Handler->>PO: Instantiate PO Aggregate
    Handler->>UoW: Register changes
    UoW->>DB: Save PO and items in Transaction
    DB-->>UI: PO Saved (Status: DRAFT)
```

---

## 3. Goods Receipt Note (GRN) Ingestion Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Receiver
    participant UI as Warehouse Portal
    participant Bus as CommandBus
    participant Handler as VerifyGRNHandler
    participant GRN as GoodsReceipt (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Receiver->>UI: Input received item counts
    UI->>Bus: Dispatch VerifyGRNCommand
    Bus->>Handler: Route Command
    Handler->>GRN: Instantiate GRN (check items against PO)
    Handler->>UoW: Register changes
    UoW->>DB: Save GRN, update PO status, write outbox
    DB-->>UI: GRN Certified (Deducted quantities added to stock)
```

---

## 4. Stock Adjustment Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Manager
    participant UI as Inventory Portal
    participant Bus as CommandBus
    participant Handler as AdjustStockHandler
    participant Inv as Inventory (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Manager->>UI: Input item code & quantity adjustment
    UI->>Bus: Dispatch AdjustStockCommand
    Bus->>Handler: Route Command
    Handler->>Inv: Log stock movement (positive/negative)
    Handler->>UoW: Register stock_movements entry
    UoW->>DB: Save movement entry & update stock level projection
    DB-->>UI: Stock count updated
```

---

## 5. Customer Payment (Khata) Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant UI as Customer Portal
    participant Bus as CommandBus
    participant Handler as ReceiveCustomerPaymentHandler
    participant Cust as Customer (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Cashier->>UI: Enter customer & cash paid amount
    UI->>Bus: Dispatch ReceiveCustomerPaymentCommand
    Bus->>Handler: Route Command
    Handler->>Cust: Log customer payment (reduces outstanding due)
    Handler->>UoW: Register customer_ledger entry & payment
    UoW->>DB: Save ledger row & update totalDue projection
    DB-->>UI: Payment posted (Credit balance updated)
```

---

## 6. Sales Return Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant UI as POS UI
    participant Bus as CommandBus
    participant Handler as ProcessSaleReturnHandler
    participant Sale as Sale (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Cashier->>UI: Select invoice & input return item counts
    UI->>Bus: Dispatch ProcessSaleReturnCommand
    Bus->>Handler: Route Command
    Handler->>Sale: Process Return (verify original invoice lines)
    Handler->>UoW: Register refund payment & reverse inventory moves
    UoW->>DB: Save return ledger entry & write outbox
    DB-->>UI: Return completed & Receipt printed
```

---

## 7. Inventory Transfer Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Operator
    participant UI as Admin UI
    participant Bus as CommandBus
    participant Handler as DispatchTransferHandler
    participant Trans as StockTransfer (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Operator->>UI: Select items, source warehouse, & target store
    UI->>Bus: Dispatch DispatchTransferCommand
    Bus->>Handler: Route Command
    Handler->>Trans: Log stock transfer (Status: IN_TRANSIT)
    Handler->>UoW: Register transit movements
    UoW->>DB: Save transfer order & adjust source stock level
    DB-->>UI: Transfer dispatched (Items in transit)
```

---

## 8. Subscription Change Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant UI as Super Admin UI
    participant Bus as CommandBus
    participant Handler as ChangeSubscriptionHandler
    participant Sub as Subscription (Aggregate)
    participant UoW as UnitOfWork
    participant DB as Database

    Admin->>UI: Select Tenant and upgrade to Growth Plan
    UI->>Bus: Dispatch ChangeSubscriptionCommand
    Bus->>Handler: Route Command
    Handler->>Sub: Update subscription tier & features
    Handler->>UoW: Register changes
    UoW->>DB: Update subscription row & write outbox
    DB-->>UI: Subscription updated (New plan features active)
```

---

## 9. User Login Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Staff
    participant UI as Login Page
    participant Bus as CommandBus
    participant Handler as LoginUserHandler
    participant DB as Database

    Staff->>UI: Input phone & password
    UI->>Bus: Dispatch LoginUserCommand
    Bus->>Handler: Route Command
    Handler->>DB: Fetch user password hash
    Handler->>Handler: Verify password cryptographically
    Handler-->>UI: Return JWT auth token
    UI-->>Staff: Access granted (Set store context)
```
