# Retail OS V2 Domain Model

This document establishes the canonical Domain Model (DDD Aggregates, Entities, and Value Objects) for Retail OS V2. It maps business concepts to domain boundaries and details fields, relationships, lifecycle states, business rules, events, commands, queries, and permissions.

---

## 1. Bounded Context Entity Map

```text
Identity & Access Context
 ├── Tenant [Aggregate]
 └── User [Aggregate]

Catalog & Inventory Context
 ├── Product [Aggregate] (Variants, Price Books)
 ├── Location [Entity] (Store, Godown, Virtual)
 └── Stock Move [Entity] (Event-sourced ledger)

Procurement Context
 ├── Supplier [Aggregate] (Supplier Profiles)
 └── Purchase [Aggregate] (Purchase Orders, GRNs)

Sales & POS Context
 ├── Sale [Aggregate] (Cart, Totals, Payments)
 └── POS Session [Aggregate] (Register, Shifts)

CRM Context
 └── Customer [Aggregate] (Khata, Credit Ledger, Loyalty)

Finance & Accounting Context
 └── Expense [Aggregate]
```

---

## 2. Product Aggregate
The Product aggregate defines a sellable good, managing variations, tax configurations, and stock thresholds.

### A. Attributes & Fields
* **id** (UUID): Unique system identifier.
* **tenantId** (UUID): Tenant namespace isolation.
* **name** (String): Display name of the product.
* **sku** (String): Stock Keeping Unit (strictly unique per tenant).
* **barcodes** (Array of Strings): Multiple UPC/EAN scan numbers pointing to this item.
* **costPrice** (Decimal): Moving average cost price of the item (utilized for P&L calculations).
* **retailPrice** (Decimal): Standard selling price before tax.
* **taxProfileId** (UUID): Reference to the active GST Tax Profile (e.g., GST 18%).
* **hsnCode** (String): Harmonized System of Nomenclature code for Indian tax reporting.
* **categoryId** (UUID?): Optional reference to Product Category.
* **brandId** (UUID?): Optional reference to Product Brand.
* **variants** (Array): Custom specifications (size, color, weight) mapped as child Variant Entities.
* **trackInventory** (Boolean): True if stock moves should be evaluated and validated.
* **reorderLevel** (Decimal): Stock quantity threshold triggering low stock warnings.
* **images** (Array of Strings): URLs of product photos.
* **status** (Enum): `DRAFT` | `ACTIVE` | `ARCHIVED`.
* **auditMetadata**: `createdAt`, `updatedAt`, `actorId`.

### B. Relationships
* Belongs to **Tenant**.
* Has many **Variants** (one-to-many child entity relation).
* Has one **Tax Profile** (many-to-one).
* Referenced by **Stock Moves** (one-to-many).
* Referenced by **Sale Items** and **Purchase Items** (one-to-many).

### C. Lifecycle State Machine
```text
[Create] ──► DRAFT ──► [Activate] ──► ACTIVE ──► [Archive] ──► ARCHIVED
```
* **DRAFT**: Created in catalog but not visible in the POS checkout screen. Editable.
* **ACTIVE**: Active and purchasable. Read-only SKU. Stock moves permitted.
* **ARCHIVED**: Soft-deleted state. Excluded from active lookups. Historical references remain intact.

### D. Business Rules
* **SKU Uniqueness**: Every Product SKU must be unique within a single Tenant namespace.
* **Barcode Indexing**: A barcode cannot map to multiple active products within the same Tenant.
* **Draft Price Gating**: Product cannot be moved to `ACTIVE` unless its `retailPrice` is greater than $0$ and it has a valid `taxProfileId`.

### E. Execution Context
* **Commands**: `CreateProduct`, `UpdateProductDetails`, `AdjustProductPricing`, `ArchiveProduct`.
* **Queries**: `GetProductDetails`, `SearchProducts`, `ListLowStockAlerts`.
* **Events Emitted**: `ProductCreated`, `ProductDetailsUpdated`, `ProductPriceAdjusted`, `ProductArchived`.
* **Permissions Required**: `catalog:write` (Commands), `catalog:read` (Queries).

---

## 3. Stock Move (Inventory Ledger) Entity
Stock is never updated via arbitrary database mutations. It is a calculated ledger of immutable Stock Moves.

### A. Attributes & Fields
* **id** (UUID): Unique transaction identifier.
* **tenantId** (UUID): Tenant isolation mapping.
* **productId** (UUID): Target product.
* **variantId** (UUID?): Specific variant child identifier.
* **sourceLocationId** (UUID): Origin inventory location.
* **destinationLocationId** (UUID): Destination inventory location.
* **quantity** (Decimal): Quantity of items moved.
* **reason** (Enum): `STOCK_IN` | `POS_SALE` | `SALE_RETURN` | `GODOWN_TRANSFER` | `AUDIT_ADJUSTMENT`.
* **auditMetadata**: `createdAt`, `actorId`.

### B. Relationships
* Belongs to **Tenant**.
* References a **Product** (many-to-one).
* References a **Source Location** and a **Destination Location** (many-to-one).

### C. Lifecycle State Machine
* **IMMUTABLE**: Once committed to database, it can never be modified or deleted. Errors are corrected via reversing ledger entries.

### D. Business Rules
* **Stock Sufficiency**: If `sourceLocation` is an `INTERNAL` location and the product's `trackInventory` is active, a move cannot exceed current calculated stock unless the system is configured in "Allow Negative Stock" mode.
* **Physical Reality Priority**: For `POS_SALE` transactions, if stock is physically sold, the system must allow negative stock and flag the mismatch for physical audit.

### E. Execution Context
* **Commands**: `ReceiveStock`, `RecordStockAdjustment`, `TransferStockBetweenLocations`.
* **Queries**: `GetStockLedger`, `CalculateProductStock`.
* **Events Emitted**: `StockMoved`, `StockReceived`, `StockAdjusted`, `StockTransferred`.
* **Permissions Required**: `inventory:write` (Commands), `inventory:read` (Queries).

---

## 4. Location Entity
Defines stock holding points, isolating physical store counters from warehouses and suppliers.

### A. Attributes & Fields
* **id** (UUID): Unique location identifier.
* **tenantId** (UUID): Tenant isolation mapping.
* **name** (String): Location name (e.g., Godown 1, Checkout 2).
* **type** (Enum): `INTERNAL` (Store/Godown) | `SUPPLIER` (Virtual source) | `TRANSIT` (Virtual inter-branch) | `LOSS` (Virtual damage).
* **status** (Enum): `ACTIVE` | `INACTIVE`.

### B. Lifecycle State Machine
* `ACTIVE` $\leftrightarrow$ `INACTIVE`. Stock moves are barred to/from `INACTIVE` locations.

---

## 5. POS Session Aggregate
Manages cashier shifts, starting drawer cash balances, and financial checkout bounds.

### A. Attributes & Fields
* **id** (UUID): Session UUID.
* **tenantId** (UUID): Tenant isolation mapping.
* **storeId** (UUID): Target store location.
* **cashierId** (UUID): Assigned operator user.
* **openingCash** (Decimal): Cash in drawer at start.
* **closingCash** (Decimal?): Actual cash counted by cashier at end.
* **expectedCash** (Decimal): Calculated cash based on starting cash + cash sales + cash inputs - cash withdrawals.
* **status** (Enum): `OPEN` | `CLOSED` | `RECONCILED`.
* **openedAt** (Timestamp)
* **closedAt** (Timestamp?)

### B. Lifecycle State Machine
```text
OPEN ──► [Close Session] ──► CLOSED ──► [Audit Match] ──► RECONCILED
```
* **OPEN**: Cashier can process checkouts. Only one open session allowed per cashier.
* **CLOSED**: POS interface locked. Cash count submitted. Discrepancies logged.
* **RECONCILED**: Manager reviewed and approved drawer reports.

### C. Business Rules
* **Single Open Shift**: A cashier user cannot have multiple active `OPEN` sessions.
* **No Closed Mutations**: A sale cannot be processed under a session once its status is `CLOSED`.

### D. Execution Context
* **Commands**: `OpenPOSSession`, `ClosePOSSession`, `ReconcilePOSSession`.
* **Queries**: `GetActiveSession`, `GetPOSSessionDetails`.
* **Events Emitted**: `POSSessionOpened`, `POSSessionClosed`, `POSSessionReconciled`.
* **Permissions Required**: `pos:cashier` (Open/Close), `pos:manager` (Reconcile).

---

## 6. Sale Aggregate
The transactional boundary of a POS sale, locking in taxation rates and payment records.

### A. Attributes & Fields
* **id** (UUID): Sales receipt unique identifier (UUID generated locally on client).
* **tenantId** (UUID): Tenant isolation mapping.
* **storeId** (UUID): Physical location of transaction.
* **sessionId** (UUID): POS Session context.
* **userId** (UUID): Cashier user processing sale.
* **customerId** (UUID?): Linked customer profile (mandatory for credit sales).
* **status** (Enum): `DRAFT` | `SUSPENDED` | `COMPLETED` | `RETURNED` | `VOIDED`.
* **items** (Array): List of Sale Line Item entities.
* **totals**: `subtotal`, `discountTotal`, `taxTotal` (GST breakdown), `grandTotal`.
* **payments** (Array): Payment methods and amounts.
* **auditMetadata**: `createdAt`, `updatedAt`.

### B. Lifecycle State Machine
```text
DRAFT ──► [Suspend] ──► SUSPENDED ──► [Resume] ──► DRAFT
  │
  └──────► [Pay in Full] ──► COMPLETED ──► [Refund/Return] ──► RETURNED
                               │
                               └────────► [Cancel/Void] ───► VOIDED
```
* **DRAFT**: Active basket. Items adding and calculating.
* **SUSPENDED**: Parked cart. Freed POS screen. Re-activatable.
* **COMPLETED**: Immutable checkout transaction. Stock deducted.
* **RETURNED**: Reversing sale associated with returning products. Generates Credit Note.
* **VOIDED**: Cancelled transaction (only allowed if not yet synced, or via manager override).

### C. Business Rules
* **Price Immutability**: Once state transitions to `COMPLETED`, item prices, tax profiles, and calculations are locked.
* **Payment Validation**: Grand total must be matched or exceeded by total of all payments. Excess payment registers as change returned.
* **Credit Requirement**: Credit transactions (`Customer Account` payment method) require a customer profile and cannot exceed the customer's active credit limit.

### D. Execution Context
* **Commands**: `CreateDraftSale`, `UpdateCartItems`, `SuspendCart`, `ProcessCheckout`, `ProcessSaleReturn`.
* **Queries**: `GetSaleDetails`, `ListSalesHistory`.
* **Events Emitted**: `SaleDraftCreated`, `SaleCompleted`, `SaleReturned`, `SaleVoided`.
* **Permissions Required**: `pos:cashier` (Draft/Checkout), `pos:manager` (Return/Void).

---

## 7. Customer Aggregate (Khata & CRM)
Tracks customer data, loyalty tiering, and active store credit ("Udhaar").

### A. Attributes & Fields
* **id** (UUID): Unique customer identifier.
* **tenantId** (UUID): Tenant isolation mapping.
* **name** (String): Customer name.
* **phone** (String): Contact phone (strictly unique per tenant).
* **creditLimit** (Decimal): Maximum allowed outstanding debit balance.
* **totalDue** (Decimal): Current outstanding debit balance.
* **loyaltyPoints** (Integer): Accumulated points.
* **status** (Enum): `LEAD` | `CUSTOMER` | `INACTIVE`.

### B. Lifecycle State Machine
* `LEAD` (No purchases) $\rightarrow$ `CUSTOMER` (Has purchase history) $\rightarrow$ `INACTIVE` (Flagged to restrict future sales).

### C. Business Rules
* **Khata Cap**: A checkout with outstanding payment cannot proceed if customer's `totalDue` + sale amount would exceed `creditLimit`.
* **Debt Settlement**: Customer debt must only be reduced by a documented Payment command.

### D. Execution Context
* **Commands**: `RegisterCustomer`, `UpdateCustomerDetails`, `PostCustomerCreditPayment`.
* **Queries**: `GetCustomerDetails`, `GetCustomerLedger`.
* **Events Emitted**: `CustomerRegistered`, `KhataDebtIncreased`, `KhataPaymentReceived`.
* **Permissions Required**: `crm:write` (Commands), `crm:read` (Queries).

---

## 8. Supplier Aggregate
Defines supplier procurement targets and outstanding balances.

### A. Attributes & Fields
* **id** (UUID): Unique supplier identifier.
* **tenantId** (UUID): Tenant isolation mapping.
* **companyName** (String)
* **gstin** (String?): Supplier GST Identification Number.
* **totalOutstanding** (Decimal): Total accounts payable balance.
* **status** (Enum): `ACTIVE` | `INACTIVE`.

### B. Execution Context
* **Commands**: `RegisterSupplier`, `UpdateSupplierDetails`, `PostSupplierPayment`.
* **Events Emitted**: `SupplierRegistered`, `SupplierAccountsPayableIncreased`, `SupplierPaymentPosted`.
* **Permissions Required**: `procurement:supplier_write`.

---

## 9. Purchase Aggregate
Represents formal inventory procurement, managing Purchase Orders (POs) and Goods Receipt Notes (GRNs).

### A. Attributes & Fields
* **id** (UUID): Unique purchase identifier.
* **tenantId** (UUID): Tenant isolation mapping.
* **supplierId** (UUID): Associated supplier.
* **status** (Enum): `DRAFT` | `APPROVED` | `ORDERED` | `RECEIVED` | `CLOSED`.
* **items** (Array): Purchase line items detailing quantities ordered, expected, and received.
* **totals**: `subtotal`, `gstTotal`, `grandTotal`.
* **auditMetadata**: `createdAt`, `updatedAt`, `actorId`.

### B. Lifecycle State Machine
```text
DRAFT ──► APPROVED ──► ORDERED ──► RECEIVED ──► CLOSED
```
* **DRAFT**: Requisition details adding.
* **APPROVED**: Confirmed by manager. Ready to dispatch to vendor.
* **ORDERED**: Sent to supplier. Awaiting receipt.
* **RECEIVED**: Stock arrived at location. Triggers `StockMove` insertion. Accounts Payable log generated.
* **CLOSED**: Completed cycle. Billing settled.

### C. Business Rules
* **Stock Ingestion Trigger**: Stock moves are generated *only* when the status changes to `RECEIVED`.
* **Overage Restraint**: Warehouse cannot receive more stock than specified on `ORDERED` lines unless manager overrides.

### D. Execution Context
* **Commands**: `DraftPurchaseOrder`, `ApprovePurchaseOrder`, `ReceiveGRN`, `ClosePurchaseOrder`.
* **Events Emitted**: `PurchaseOrderDrafted`, `PurchaseOrderApproved`, `StockReceivedViaGRN`, `PurchaseOrderClosed`.
* **Permissions Required**: `procurement:write`.

---

## 10. Expense Aggregate
Tracks structural shop costs, impacting real-time profit and loss calculations.

### A. Attributes & Fields
* **id** (UUID)
* **tenantId** (UUID)
* **category** (Enum): `RENT` | `SALARIES` | `UTILITIES` | `TEA_COFFEE` | `MISC`.
* **amount** (Decimal)
* **paymentMethod** (Enum): `CASH` | `BANK_TRANSFER` | `UPI`.
* **sessionId** (UUID?): Associated POS register session context (for cash drawer checkout audits).
* **auditMetadata**: `createdAt`, `actorId`.

### B. Lifecycle State Machine
* **RECORDED**: Immutable database record once submitted.

### C. Execution Context
* **Commands**: `RecordExpense`.
* **Events Emitted**: `ExpenseRecorded`.
* **Permissions Required**: `finance:expense_write`.

---

## 11. Tenant Aggregate
The logical boundary of a customer account on the SaaS platform.

### A. Attributes & Fields
* **id** (UUID)
* **businessName** (String)
* **planTier** (Enum): `STARTER` | `GROWTH` | `ENTERPRISE`.
* **status** (Enum): `ACTIVE` | `SUSPENDED` | `ARCHIVED`.
* **modulesEnabled** (Array of Strings): Active module flags.
* **auditMetadata**: `createdAt`, `updatedAt`.

### B. Lifecycle State Machine
* `ACTIVE` $\rightarrow$ `SUSPENDED` (Subscription failed/grace period ended) $\rightarrow$ `ARCHIVED` (Purged/Soft delete).

### C. Execution Context
* **Commands**: `ProvisionTenant`, `ChangeTenantStatus`, `UpdateLicensedModules`.
* **Events Emitted**: `TenantProvisioned`, `TenantStatusUpdated`, `TenantEntitlementsChanged`.
* **Permissions Required**: `superadmin:all`.

---

## 12. Cross-Document Reference Map
* **Product Attributes** map directly to tables in [RetailOS_Data_Model.md Section 6](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Data_Model.md).
* **Purchase and Sales lifecycles** dictate sequential flow transitions in [RetailOS_Business_Workflows.md Section 2 & 4](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Business_Workflows.md).
* **Accounting state triggers** map to ledger entry creations documented in [RetailOS_Accounting.md Section 4](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Accounting.md).
* **Entity Command Contexts** map directly to validation schemas in [COMMAND_MATRIX.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/COMMAND_MATRIX.md).
