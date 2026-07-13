# Retail OS V2 Business Workflows

This specification defines the canonical workflows, state machines, and lifecycle transitions for Retail OS V2. Every feature implementation must align with the state rules and workflow diagrams documented below.

---

## 1. Entity State Machines

```mermaid
stateDiagram-v2
    [*] --> Draft : Create Product/Purchase/Sale

    state "Product Lifecycle" as PL {
        Draft --> Active : Admin Approval / Price Set
        Active --> Archived : Deprecate
        Archived --> Active : Re-activate
    }

    state "Sale Lifecycle" as SL {
        [*] --> SaleDraft
        SaleDraft --> Suspended : Park Cart
        Suspended --> SaleDraft : Resume Cart
        SaleDraft --> Completed : Pay in Full
        Completed --> Returned : Refund Processing
        Completed --> Voided : Reversing Error
    }

    state "Purchase Order Lifecycle" as POL {
        [*] --> PODraft
        PODraft --> Approved : Manager Verify
        Approved --> Ordered : Sent to Vendor
        Ordered --> Received : GRN Counted & Verified
        Received --> Closed : Invoice Cleared
    }

    state "Customer CRM Lifecycle" as CL {
        [*] --> Lead
        Lead --> Customer : First Completed Purchase
        Customer --> Inactive : Flagged (Credit Default / Abuse)
        Inactive --> Customer : Credit Cleared
    }
```

---

## 2. Inventory Procurement Workflow (GRN)
This workflow handles stock intake from external suppliers and maps incoming counts into ledger movements.

```mermaid
sequenceDiagram
    actor Manager as Store Manager
    participant PO as Purchase Aggregate
    participant Ledger as Stock Move Ledger
    participant AP as Accounts Payable

    Manager->>PO: DraftPurchaseOrder(SupplierID, Items)
    PO-->>Manager: Status: DRAFT
    Manager->>PO: ApprovePurchaseOrder()
    PO-->>Manager: Status: APPROVED
    Manager->>PO: OrderFromSupplier()
    PO-->>Manager: Status: ORDERED (Sent via PDF/WhatsApp)
    Note over PO: Goods arrive at Godown
    Manager->>PO: ReceiveGRN(ReceivedQuantities)
    PO->>PO: Verify item counts vs ordered
    PO->>Ledger: RecordStockMove(VIRTUAL_SUPPLIER -> INTERNAL, Qty)
    PO->>AP: IncreaseSupplierOutstanding(GrandTotal)
    PO-->>Manager: Status: RECEIVED (Stock increased)
```

---

## 3. POS Billing & Checkout Workflow (Sales)
This is the frontline checkout sequence, optimized for sub-5 second processing.

```mermaid
sequenceDiagram
    actor Cashier as Cashier Operator
    participant POS as POS Session Aggregate
    participant Sale as Sale Aggregate
    participant Ledger as Stock Move Ledger
    participant Khata as Customer Khata Ledger

    Cashier->>POS: VerifySessionOpen()
    POS-->>Cashier: Yes (Session ID active)
    Cashier->>Sale: AddItem(Barcode / SKU)
    Sale->>Sale: Run Pricing & Tax Pipeline
    Sale-->>Cashier: Display Updated Subtotal / Tax
    Cashier->>Sale: SelectPaymentMethod(CASH/UPI/CUSTOMER_ACCOUNT)
    alt is Credit (Customer Account)
        Cashier->>Khata: VerifyCreditLimit(CustomerID, SaleTotal)
        Khata-->>Cashier: Authorized / Denied
    end
    Cashier->>Sale: FinalizePayment()
    Sale->>Sale: Validate Total Paid >= Grand Total
    Sale->>Ledger: RecordStockMove(INTERNAL -> VIRTUAL_LOSS, Qty)
    alt is Credit (Customer Account)
        Sale->>Khata: IncreaseCustomerDebt(SaleTotal)
    end
    Sale-->>Cashier: Print Thermal Receipt & Status: COMPLETED
```

---

## 4. Sales Return & Refund Workflow
Handles reverse product routing and credit note allocation.

```mermaid
sequenceDiagram
    actor Manager as Store Manager
    participant Sale as Sale Aggregate
    participant Ledger as Stock Move Ledger
    participant CR as Customer CRM / Cash

    Manager->>Sale: ProcessSaleReturn(SaleID, ReturnItems)
    Sale->>Sale: Validate items belong to original invoice
    Sale->>Sale: Calculate refund tax amounts (CGST/SGST/IGST)
    Sale->>Ledger: RecordStockMove(VIRTUAL_LOSS -> INTERNAL, Qty)
    alt original payment was Credit
        Sale->>CR: IssueCreditNote / ReduceCustomerDebt(RefundTotal)
    else original payment was Cash/UPI
        Sale->>CR: DispenseCash / UPI Reversal(RefundTotal)
    end
    Sale-->>Manager: Status: RETURNED (Stock reinstated, Credit Note printed)
```

---

## 5. Offline & Background Synchronization Workflow
The engine routing local SQLite changes to PostgreSQL when network drops occur.

```mermaid
sequenceDiagram
    participant UI as POS UI View
    participant SQ as SQLite Sync Queue
    participant Sync as Sync Engine (Client)
    participant API as Fastify Cloud API
    participant PG as PostgreSQL DB

    UI->>SQ: EnqueueAction(uuid, 'SALE_CREATE', payload)
    SQ-->>UI: Instantly commits locally & releases UI
    Note over Sync: Network connectivity established
    Sync->>SQ: FetchPendingActions(limit 500)
    SQ-->>Sync: Return batch
    Sync->>API: POST /api/v2/sync/push (batch payload)
    API->>PG: Begin DB Transaction
    API->>PG: Save Sales & Items
    API->>PG: Process Event Triggers (Stock deduct / Khata increase)
    API->>PG: Commit DB Transaction
    API-->>Sync: 200 OK (Sync Successful)
    Sync->>SQ: DeleteCompletedActions(uuids)
    Sync->>API: GET /api/v2/sync/pull?since=watermark
    API-->>Sync: Incremental delta changes
    Sync->>SQ: ApplyDeltasToLocalTables()
```

---

## 6. Financial Settlement & Shift Reconciliation Workflow
Daily closing process mapping cashier register balances.

* **Step 1: Open Register**: Cashier opens shift $\rightarrow$ inputs `opening_cash` $\rightarrow$ system registers session status as `OPEN`.
* **Step 2: Operations audit**: Cashier bills customers $\rightarrow$ cash sales increase cash drawer ledger; card/UPI sales register as independent totals.
* **Step 3: Close Register**: Cashier counts actual drawer cash at shift end $\rightarrow$ enters `closing_cash` $\rightarrow$ system calculates `expected_cash` (Opening + Cash Sales + Cash In - Cash Out) $\rightarrow$ marks shift `CLOSED`.
* **Step 4: Reconcile**: Store Manager reviews closing logs $\rightarrow$ marks shift `RECONCILED` $\rightarrow$ system writes journal entry to Cash Book.
