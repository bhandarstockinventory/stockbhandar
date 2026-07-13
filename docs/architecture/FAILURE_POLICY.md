# Failure Policy & Exception Matrix

This document defines the error handling, recovery, retry, and auditing policies for core system exceptions in Retail OS V2.

---

## 1. POS Sale Context Failure Policy

### A. Register Session Closed
* **Exception**: `RegisterSessionClosedException`
* **Recovery**: Cashier checkout is blocked. The application service prompts the cashier to open a register shift.
* **Retry Policy**: None (Requires human action).
* **User Message**: "Checkout failed: Active cashier register shift session is closed. Please open register session."
* **Audit Logging**: Logs attempt in terminal audits: `SessionClosedCheckoutAttempted`.

### B. Negative Stock Level
* **Exception**: `InsufficientStockException`
* **Recovery**: Blocks transaction if product configuration `trackInventory` is active.
* **Retry Policy**: None.
* **User Message**: "Cannot complete sale: Insufficient inventory stock for product {product_name}."
* **Audit Logging**: Logs warnings: `InsufficientInventorySaleBlocked`.

### C. Duplicate Idempotency Key
* **Exception**: `DuplicateIdempotencyKeyException`
* **Recovery**: Resolves duplicate key, returns the cached result of the completed transaction.
* **Retry Policy**: None (Safely ignored, returning the original response).
* **User Message**: None (Processed silently in background).
* **Audit Logging**: Logs: `IdempotentRequestDuplicationResolved`.

---

## 2. Inventory Context Failure Policy

### A. Reservation Expired
* **Exception**: `StockReservationExpiredException`
* **Recovery**: Automatically releases reserved stock back to availability.
* **Retry Policy**: Background worker sweeps expired reservations hourly.
* **User Message**: "Reservation expired. Stock has been returned to inventory."
* **Audit Logging**: Logs: `StockReservationLeaseExpired`.

### B. Location/Warehouse Inactive
* **Exception**: `LocationInactiveException`
* **Recovery**: Blocks adjustments or transfers to/from the target location.
* **Retry Policy**: None.
* **User Message**: "Operation failed: The target location/warehouse is inactive."
* **Audit Logging**: Logs: `InactiveLocationOperationBlocked`.

---

## 3. CRM Context Failure Policy

### A. Credit Limit Exceeded
* **Exception**: `CreditLimitExceededException`
* **Recovery**: Blocks credit checkout if customer outstanding balance exceeds credit ceiling.
* **Retry Policy**: None.
* **User Message**: "Checkout failed: Customer outstanding credit balance exceeds credit limit of ₹{credit_limit}."
* **Audit Logging**: Logs: `CustomerCreditLimitExceededBlocked`.

### B. Customer Profile Archived
* **Exception**: `CustomerArchivedException`
* **Recovery**: Blocks sales, invoices, and payments associated with archived customers.
* **Retry Policy**: None.
* **User Message**: "Cannot perform operation: Customer profile is archived."
* **Audit Logging**: Logs: `ArchivedCustomerTransactionBlocked`.

---

## 4. Accounting Context Failure Policy

### A. Fiscal Period Closed
* **Exception**: `FiscalPeriodClosedException`
* **Recovery**: Rejects journal posting. Downstream sync operations are paused or queued.
* **Retry Policy**: Pauses accounting outbox execution until the target period is reopened.
* **User Message**: "Posting blocked: The financial fiscal period for transaction date {date} is closed."
* **Audit Logging**: Logs: `ClosedFiscalPeriodPostingAttempted`.

### B. Missing Ledger Posting Rule
* **Exception**: `MissingPostingRuleException`
* **Recovery**: The accounting event handler routes the unmapped transaction to a suspense account and queues it for review.
* **Retry Policy**: Retries posting rules load from database.
* **User Message**: "Transaction posted to suspense: Missing accounting rule map for transaction type {event_type}."
* **Audit Logging**: Logs: `SuspenseLedgerPostingRouted`.
