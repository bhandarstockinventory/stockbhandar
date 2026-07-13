# Product Architecture Specification (Version 2)
**The Inventory-First Operating System for Indian Businesses**

---

## 1. Business Philosophy

### What problems are we solving?
Indian businesses operate in a chaotic, fast-paced environment where traditional ERPs (Tally, SAP) are too complex, and modern POS systems are too simplistic. We solve:
- **Speed of Execution:** Checkout and inventory ingestion must happen at the speed of thought.
- **Credit Chaos:** Managing 'Khata' (customer credit) and supplier dues is messy and informal.
- **Offline Reliability:** Internet infrastructure is unpredictable; businesses cannot stop billing when the internet drops.
- **Scale:** Transitioning from a single Kirana store to a multi-warehouse distributorship currently requires changing software.

### Who is our ideal customer?
The ambitious Indian SMB.
- Retailers (Kirana, Electronics, Hardware, Clothing)
- Wholesalers and Distributors
- Future: Pharmacies, Restaurants, Light Manufacturers

### Who are we NOT building for?
- Global enterprises requiring massive custom SAP implementations.
- Service-only businesses with zero physical inventory (e.g., consultancies, digital agencies).

### Principles guiding product decisions
- **Frictionless Onboarding:** A user must be able to bill within 3 minutes of account creation.
- **Inventory is Sacred:** Every physical movement of a product must have an auditable systemic equivalent.
- **Offline-First Always:** The business must never halt. Sync is a background privilege, not a foreground requirement.
- **Modular by Default:** Customers should only see and pay for what they use.

### When should we reject features?
Reject features that:
- Break the offline-first guarantee.
- Require heavy professional services to implement for a standard user.
- Violate the principle of single-source-of-truth for inventory.
- Bloat the POS checkout interface (billing speed is paramount).

---

## 2. Platform Principles (The Constitution)

1. **Offline-First:** The client is the primary author. The server is the persistent ledger. Conflict resolution always favors the latest client truth for transactions, and merges for metadata.
2. **Event-Driven Inventory:** Inventory is never updated via arbitrary database sets. It is a calculated ledger of `Stock Moves`.
3. **Auditable Everything:** Every action requires an actor, a timestamp, and an intent.
4. **Tenant Isolation:** Data must be strictly segregated at the tenant (Business) level.
5. **Granular Permissions:** UI and backend capabilities are driven by discrete permissions, not hardcoded roles.
6. **Stateless UI:** Business logic lives in the domain layer, never in the UI components.
7. **Extensibility:** The platform must expose webhooks and APIs for every core entity to support future marketplaces.

---

## 3. Business Domains

### A. Identity & Access
- **Purpose:** Manage who accesses what.
- **Responsibilities:** Authentication, Authorization, Tenant resolution, API Key management.
- **Entities:** User, Session, Permission Grant, API Key.
- **Dependencies:** Platform Administration.
- **Future:** SSO integration, Biometric POS login.

### B. Platform Administration (SaaS)
- **Purpose:** Manage the commercial aspects of the platform.
- **Responsibilities:** Billing, Subscription tiers, Module provisioning, Feature flags.
- **Entities:** Tenant (Business), Subscription, Billing Invoice, Feature Toggle.
- **Dependencies:** None.
- **Future:** App Marketplace provisioning.

### C. Master Data
- **Purpose:** Centralized repository for core business records.
- **Responsibilities:** Managing taxonomies, global settings, taxes, and ledgers.
- **Entities:** Tax Rate (GST), Category, Brand, Unit of Measure, Location/Warehouse.
- **Dependencies:** Platform Administration.
- **Future:** Global GS1 barcode database integration.

### D. Inventory Engine (Core)
- **Purpose:** The absolute source of truth for all physical goods.
- **Responsibilities:** Tracking stock levels, valuation, barcodes, stock movements, and audits.
- **Entities:** Product, Variant, Stock Move, Stock Ledger, Serial Number, Batch/Lot.
- **Dependencies:** Master Data.
- **Future:** Expiry tracking (Pharmacy), Multi-dimensional variants (Clothing).

### E. Procurement & Suppliers (Purchasing)
- **Purpose:** Acquiring goods.
- **Responsibilities:** Purchase orders, Supplier ledgers, Goods Receipt Notes (GRN).
- **Entities:** Supplier, Purchase Order, Bill, Supplier Payment.
- **Dependencies:** Inventory, Master Data.
- **Future:** Demand forecasting, auto-reordering.

### F. Sales & POS (Omnichannel)
- **Purpose:** Revenue generation.
- **Responsibilities:** Cash register, Checkout workflows, Cart management, Invoicing.
- **Entities:** POS Session, Sale, Line Item, Payment, Receipt.
- **Dependencies:** Inventory, Master Data, Customers.
- **Future:** Self-checkout kiosks, E-commerce cart sync.

### G. Customers & CRM
- **Purpose:** Managing buyer relationships and credit.
- **Responsibilities:** Customer profiling, Khata (credit ledger), Loyalty points.
- **Entities:** Customer, Customer Ledger, Loyalty Account.
- **Dependencies:** Sales, Master Data.
- **Future:** WhatsApp marketing automation, Tiered loyalty.

### H. Finance & Accounting
- **Purpose:** Tracking money movement and profitability.
- **Responsibilities:** Chart of accounts, Expenses, Profit/Loss, Tax reporting.
- **Entities:** Expense, Account, Journal Entry.
- **Dependencies:** Sales, Procurement, Identity (for payroll later).
- **Future:** Full double-entry bookkeeping, Bank integrations.

---

## 4. Modules (Independently Licensable)

1. **POS (Core):** Rapid billing, basic cash management.
2. **Inventory (Core):** Single-location stock tracking, barcode management.
3. **Advanced Inventory:** Multi-warehouse, stock transfers, batch/serial tracking.
4. **Purchasing & AP:** Purchase Orders, Supplier ledgers, Goods Receipt.
5. **Khata (CRM):** Customer credit management, statement generation.
6. **Loyalty:** Point generation, redemption workflows.
7. **Expense Management:** Tracking daily shop expenses.
8. **GST & Compliance:** GSTR reports, E-invoicing, E-way bills.
9. **Analytics:** Advanced dashboards, custom reports.
10. **B2B Wholesale:** Price lists, bulk discounts, quote generation.

---

## 5. Subscription Plans

| Module | Starter (Free/Low) | Growth | Professional | Enterprise |
| :--- | :--- | :--- | :--- | :--- |
| **Locations** | 1 | 2-3 | Up to 10 | Unlimited |
| **Users** | 2 | 5 | 20 | Unlimited |
| **POS & Inv** | Yes | Yes | Yes | Yes |
| **Khata (Credit)**| No | Yes | Yes | Yes |
| **Purchasing** | No | Yes | Yes | Yes |
| **Adv Inventory** | No | No | Yes | Yes |
| **GST Compl.** | No | No | Yes | Yes |
| **B2B Wholesale** | No | No | No | Yes |
| **API Access** | No | No | No | Yes |

*Upgrades:* Handled seamlessly. Subscriptions are billed at the Tenant level. Module toggles are dynamically injected into the client upon sync, instantly revealing/hiding UI sections.

---

## 6. User Types & Roles

*Roles are templates; permissions are the reality.*

1. **Platform Owner:** Manages the SaaS infrastructure (Super Admin).
2. **Business Owner:** Tenant owner. Can access billing, delete data, and view all locations.
3. **Store Manager:** Can manage inventory, process returns, view store-specific P&L, manage cashiers.
4. **Cashier:** Restricted to POS. Can open/close their specific register session. Cannot view cost prices.
5. **Warehouse Staff:** Can process Stock Moves (GRN, Transfers, Audits) but cannot view financial data.
6. **Accountant:** Can view reports, GST data, expenses, and ledgers. Cannot alter physical stock.
7. **Auditor (Read-Only):** Can view reports and logs but cannot execute any write operations.

---

## 7. Permissions Architecture

- **Role-Based:** Users are assigned default roles for quick onboarding.
- **Permission-Based (RBAC/ABAC):** Every API endpoint and UI component checks a specific permission (e.g., `inventory:read`, `sale:refund`). Roles are just collections of these permissions.
- **Scope-Based (Store Access):** A user is granted access to a specific array of `Location` IDs. They cannot see or transact on locations outside their scope.
- **Field-Level:** Specific permissions govern visibility of sensitive fields (e.g., `product:view_cost_price`).

---

## 8. Business Entities (Redesigned)

### 1. Product (Item)
- **Owner:** Inventory Engine
- **Lifecycle:** Draft -> Active -> Archived
- **Relationships:** Belongs to Category, Brand, Tax Rate. Has many Variants.
- **Rules:** Must have a unique SKU. Cannot be deleted if linked to a completed Sale or PO.
- **Extensibility:** EAV (Entity-Attribute-Value) model for custom fields (e.g., IMEI, Size, Color).

### 2. Location
- **Owner:** Master Data
- **Lifecycle:** Active -> Inactive
- **Rules:** Can be of type: `STORE`, `WAREHOUSE`, `VIRTUAL_LOSS`, `VIRTUAL_SUPPLIER`, `VIRTUAL_TRANSIT`.

### 3. Stock Move (The Ledger)
- **Owner:** Inventory Engine
- **Lifecycle:** Immutable upon execution.
- **Relationships:** Links a Product, Source Location, Destination Location, and Actor.
- **Rules:** The atomic unit of inventory. `Stock Level` is entirely calculated by summing moves.

### 4. Sale
- **Owner:** Sales & POS
- **Lifecycle:** Cart -> Pending -> Completed / Cancelled / Refunded
- **Relationships:** Belongs to Location, User, POS Session. Has many Sale Items. Optionally linked to Customer.
- **Rules:** A Sale locks the unit price and tax rate at the time of transaction. 

### 5. POS Session
- **Owner:** Sales & POS
- **Lifecycle:** Open -> Closed -> Reconciled
- **Rules:** Links physical drawer cash to systemic transactions.

### 6. Ledger Entry
- **Owner:** Finance & Accounting
- **Lifecycle:** Immutable upon posting.
- **Rules:** Records financial debit/credit for Customers (Khata) or Suppliers.

---

## 9. Business Workflows

### 1. Inventory Receiving (GRN)
- **Trigger:** Goods arrive from a supplier.
- **Steps:** 
  1. Create Purchase Order (optional).
  2. Initiate Receive flow.
  3. Scan/Enter quantities.
  4. System executes `Stock Move` from `VIRTUAL_SUPPLIER` to `WAREHOUSE`.
  5. System creates AP (Accounts Payable) Ledger Entry for Supplier.
- **Rules:** Cannot receive more than ordered (if strict PO mode enabled).

### 2. Multi-Store Transfer
- **Trigger:** Stock moved from Warehouse to Retail Store.
- **Steps:**
  1. Warehouse initiates Transfer Out -> Stock moves to `VIRTUAL_TRANSIT`.
  2. Store initiates Transfer In -> Stock moves from `VIRTUAL_TRANSIT` to `STORE`.
- **Rules:** Transit location prevents stock from appearing "available" during transit.

### 3. POS Sale (Offline)
- **Trigger:** Customer checks out.
- **Steps:** 
  1. Client calculates totals.
  2. Client commits Sale to local SQLite.
  3. Client generates UUID for Sale.
  4. Client updates local Stock cache.
  5. Sync Engine pushes payload to Server when online.
- **Rules:** Server accepts client UUID. If stock drops below zero on server during merge, server accepts negative stock (to trust the physical sale) but flags it for audit.

### 4. Customer Credit (Khata) Settlement
- **Trigger:** Customer pays past dues.
- **Steps:** 
  1. User records Payment.
  2. System generates Ledger Entry crediting the Customer account.
  3. System links Payment to oldest unpaid Sales (FIFO settlement).

---

## 10. Business Rules (Pure Logic)

- **Inventory Trust:** Physical reality always supersedes systemic reality. If a cashier sells an item, the system must allow it (even if systemic stock is 0), resulting in negative stock, which highlights a previous receiving error.
- **Immutability of Sales:** Once a Sale is `Completed`, it cannot be edited. It can only be `Refunded` (generating a new reversing transaction).
- **Tax Finality:** The tax amount on a Sale Item is hardcoded at the exact moment of sale. Future changes to a Product's tax rate do not affect historical sales.
- **Credit Limits:** If a Customer has a defined credit limit, a Khata sale cannot proceed if it breaches the limit, unless overridden by a Manager.
- **Session Integrity:** A POS Session cannot be closed if there are pending (un-synced) offline transactions.

---

## 11. Future Roadmap

### Today (V2 Launch)
- Core POS, Multi-store Inventory, Offline-first sync, Basic Khata, Role-based access, Dashboards.

### 1 Year
- Advanced Purchasing, B2B Wholesale flows, Multi-level Tax (GST India specific compliance), Loyalty programs.

### 3 Years
- E-commerce integration (Shopify/WooCommerce sync), Public API & Webhooks, Pharmacy compliance (Batch & Expiry).

### 5 Years
- AI-driven demand forecasting, Auto-PO generation, Light Manufacturing (Bill of Materials & Assembly), App Marketplace.

### 10 Years
- Full ERP replacement. Complete double-entry accounting, Payroll, Global taxation engines, Enterprise workflow automation.

---
*This document serves as the foundation for the Version 2 Platform. No architectural or database design decisions should be finalized without validating against these principles and domain boundaries.*
