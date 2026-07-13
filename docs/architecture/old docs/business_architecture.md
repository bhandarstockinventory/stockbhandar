# Business Architecture Specification

## 1. Executive Summary
This document outlines the Business Architecture of the existing Point of Sale (POS) and Inventory Management platform. It captures the underlying business domain, rules, entities, and workflows that govern the platform's behavior, independent of its technical implementation. The system is designed to provide retail businesses with a fast, intuitive billing experience coupled with robust inventory tracking and customer credit management. 

## 2. Business Vision
The platform aims to solve the operational friction of retail stores by providing an ultra-fast checkout process, seamless stock management, and basic customer ledger (khata) capabilities. It targets independent store owners, managers, and cashiers, offering a multi-tenant SaaS model where businesses pay for subscription plans that unlock specific capabilities. 

## 3. Actors
- **Business**: The tenant entity paying for the platform (Platform Subscriber).
- **Users**: System operators belonging to a Business (e.g., Owners, Managers, Cashiers).
- **Customers**: The end-consumers purchasing goods from the Business.
- **Suppliers**: External entities providing stock (implied via stock adjustments).

## 4. Business Domains
- **Platform & Subscription**: Manages multi-tenant isolation, billing plans, subscription states, and feature flags (modules).
  - *Purpose*: Monetize the platform and isolate customer data.
- **Identity & Access**: Manages user authentication, roles, and access boundaries within a business.
  - *Purpose*: Ensure security, accountability, and proper access control.
- **Inventory**: Tracks product catalog, pricing, stock levels, stock movements, and locations.
  - *Purpose*: Provide accurate, real-time visibility into available goods and cost of goods sold.
- **Sales & Billing (POS)**: Orchestrates the checkout process, pricing logic, taxation, discounting, and cart management.
  - *Purpose*: Facilitate rapid, accurate customer transactions and revenue generation.
- **Cash Management (Register)**: Manages POS sessions, shifts, and physical drawer cash balances.
  - *Purpose*: Prevent theft and reconcile physical cash with systemic sales.
- **Customers & Credit (Ledger)**: Tracks customer profiles, purchase history, and outstanding debts.
  - *Purpose*: Retain customers and manage store credit (khata) seamlessly.
- **Analytics & Reporting**: Aggregates sales, profit, and stock data.
  - *Purpose*: Provide business intelligence to store owners for better decision-making.

## 5. Domain Ownership
Every business concept belongs to exactly one domain:
- **Businesses (Tenants)** -> Platform & Subscription
- **Plans & Subscriptions** -> Platform & Subscription
- **Feature Modules & Overrides** -> Platform & Subscription
- **Users** -> Identity & Access
- **Roles** -> Identity & Access
- **Products** -> Inventory
- **Stock & Locations** -> Inventory
- **Stock Moves & Logs** -> Inventory
- **Sales & Invoices** -> Sales & Billing
- **Sale Items (Line Items)** -> Sales & Billing
- **POS Sessions (Shifts)** -> Cash Management
- **Cash In / Out** -> Cash Management
- **Customers** -> Customers & Credit
- **Customer Ledger (Total Due)** -> Customers & Credit
- **Dashboard Metrics** -> Analytics & Reporting

## 6. Business Entities
- **Business**: The core tenant. 
  - *Owner*: Platform & Subscription
  - *Lifecycle*: Created upon sign-up; Modified by Platform Admin/Owner.
- **Subscription**: The active commercial agreement.
  - *Owner*: Platform & Subscription
  - *Business Rules*: Grants access to specific Modules based on the chosen Plan.
- **User**: An employee or owner operating the system.
  - *Owner*: Identity & Access
  - *Relationships*: Belongs to 1 Business. Has 1 Role.
- **Product**: A sellable good.
  - *Owner*: Inventory
  - *Business Rules*: Tracks pricing, cost price, GST, and physical stock count.
- **Location**: A physical or conceptual place for stock (e.g., INTERNAL, LOSS, SUPPLIER).
  - *Owner*: Inventory
- **Stock Move**: A transactional transfer of stock between locations.
  - *Owner*: Inventory
  - *Business Rules*: Moving stock from INTERNAL decreases available stock.
- **Inventory Log**: An immutable audit trail of stock changes.
  - *Owner*: Inventory
- **Customer**: A buyer of goods.
  - *Owner*: Customers & Credit
  - *Business Rules*: Maintains a `total_due` balance for credit purchases.
- **Sale**: A finalized transaction.
  - *Owner*: Sales & Billing
  - *Relationships*: Contains multiple Sale Items. Tied to 1 Session, 1 User, optionally 1 Customer.
- **Sale Item**: A product sold at a specific quantity and locked price.
  - *Owner*: Sales & Billing
- **POS Session**: A cashier's shift.
  - *Owner*: Cash Management
  - *Business Rules*: Tracks opening cash, closing cash, and calculates expected cash.
- **Cash In/Out**: Manual drawer adjustments.
  - *Owner*: Cash Management

## 7. Workflows
- **Opening Register**: 
  - *Trigger*: Cashier starts shift.
  - *Steps*: Enter opening cash -> create OPEN Session.
  - *Rules*: Only one active session per user allowed.
- **Customer Checkout (Billing)**:
  - *Trigger*: Customer brings items to counter.
  - *Steps*: Scan/Add items -> calculate total & tax -> select payment method -> finalize.
  - *Rules*: Decrements inventory stock; generates Inventory Logs; locks unit prices in Sale Items.
- **Credit Sale (Khata)**:
  - *Trigger*: Customer buys on credit.
  - *Steps*: Same as checkout but payment type is 'Customer Account'.
  - *Rules*: Increases Customer's `total_due` by the sale total.
- **Stock Adjustment**:
  - *Trigger*: Inventory audit or stock receiving.
  - *Steps*: Select Product -> define quantity -> select source/dest locations -> create Stock Move.
  - *Rules*: Cannot move more stock than available if moving out of INTERNAL.
- **Closing Register**:
  - *Trigger*: Cashier ends shift.
  - *Steps*: Count drawer -> enter closing cash -> calculate expected cash -> close Session.
  - *Expected Outcome*: Session status becomes CLOSED; discrepancies are logged.

## 8. Business Rules
- A Business cannot operate without a Plan (defaults to 'free' or 'pro').
- A User must belong to exactly one Business.
- A POS Session must be OPEN to process cash transactions (implied by workflow).
- A User can have at most one OPEN POS Session at any given time.
- A Sale cannot be finalized if a Product has insufficient stock (when `track_inventory` is true).
- Completing a Sale immediately deducts stock and records a reason ('Sold via POS').
- Sales processed as 'Customer Account' (CREDIT) strictly require a linked Customer and immediately increase their debt.
- Customer debt (`total_due`) decreases when payments are explicitly recorded.
- Stock Moves must have a source and destination location.
- Only stock residing in 'INTERNAL' locations counts as available inventory.
- Product cost price is utilized exclusively for calculating Profit margins on the Dashboard.
- Dashboard 'Top Products' are calculated based on quantities sold in the last 30 days.
- Module access is determined by the Subscription Plan but can be overridden per Business.

## 9. User Roles
- **Owner**:
  - *Responsibilities*: Manages business settings, subscriptions, and platform billing. Full oversight.
  - *Permissions*: Unrestricted.
- **Manager (Inferred)**:
  - *Responsibilities*: Inventory management, viewing reports, adjusting stock.
  - *Permissions*: Cannot alter subscription plans.
- **Cashier**:
  - *Responsibilities*: Processing sales, opening/closing registers.
  - *Restrictions*: Limited access to broad financial reports or backend configuration.

## 10. Platform Modules
- **POS (Point of Sale)**: The rapid billing interface. (High business value; core offering).
- **Inventory Engine**: Product, stock, and barcode management.
- **Customer Ledger**: Credit tracking and order history.
- **Cash Management**: Session and drawer tracking.
- **Dashboard**: High-level analytics (Sales, Profit, Low Stock).

## 11. Platform Capabilities
- **Fast Barcode Scanning**: Keyboard-first rapid entry.
- **Tax (GST) Calculation**: Automated line-item tax derivation.
- **Store Credit (Khata) Management**: Integrated directly into checkout.
- **Shift & Drawer Tracking**: End-of-day reconciliation.
- **Immutable Inventory Auditing**: Odoo-style stock moves and logs.
- **Feature Flagging**: Plan-based and override-based capability toggling.
- **Offline-First Synchronization**: System is designed to operate locally and sync when online (as per MVP strategy).

## 12. Dependency Graph
```text
Dashboard
 ├── Sales & Billing
 ├── Inventory
 └── Customers & Credit

Sales & Billing
 ├── Inventory (Products, Stock)
 ├── Cash Management (Sessions)
 └── Customers & Credit (Profiles, Debt)

Cash Management
 └── Identity (Users)

Inventory
 └── Identity (Users)

Identity & Access
 └── Platform & Subscription (Tenants)
```

## 13. Domain Model
```text
Platform
├── Platform & Subscription
│   ├── Business
│   ├── Subscription
│   ├── Plan
│   ├── Module
│   └── Payment
├── Identity & Access
│   ├── User
│   └── Role
├── Inventory
│   ├── Product
│   ├── Location
│   ├── Stock Move
│   └── Inventory Log
├── Sales & Billing
│   ├── Sale
│   └── Sale Item
├── Cash Management
│   ├── POS Session
│   └── Cash In/Out
├── Customers & Credit
│   ├── Customer
│   └── Customer Ledger
└── Analytics & Reporting
    └── Dashboard Metrics
```

## 14. Missing Domains
To evolve into a comprehensive enterprise ERP, the following domains are currently absent:
- **Purchasing / Purchase Orders**: Formal supplier ordering workflows.
- **Supplier Management**: AP (Accounts Payable) tracking.
- **Warehouse Management**: Bin locations, advanced routing, multi-store stock transfers.
- **Returns & Refunds**: Explicit workflows for RMAs, restocking, and credit notes.
- **Accounting / General Ledger**: Chart of accounts, double-entry bookkeeping, trial balance.
- **HR & Payroll**: Employee attendance, commissions, and wage tracking.
- **E-commerce & API Integrations**: Webhooks, online store sync, delivery platform aggregators.

## 15. Unknowns
- It is unknown if GST reporting (GSTR-1/GSTR-3B formats) is supported or intended, as only basic GST calculation exists.
- It is unknown how receipt printing (ESC/POS) is technically orchestrated from the browser/mobile to hardware.
- It is unknown if offline-sync conflict resolution rules prioritize the server or the client.
- The exact permission boundaries (ACLs) for the 'Manager' and 'Cashier' roles are inferred but not strictly codified in the database schema.
