# Retail OS V2 User Roles & Permissions

This document defines the Role-Based Access Control (RBAC) and attribute scopes for Retail OS V2. It specifies what actions each user role can take and the boundaries of their data visibility.

---

## 1. System Roles Summary
1. **Super Admin**: Platform operator. Can manage SaaS infrastructure, tenants, plan pricing, globally view billing status, and toggle feature flag exceptions.
2. **Business Owner**: Tenant owner. Can access business billing settings, manage multiple store locations, edit company address details, delete transaction drafts, and assign roles to users.
3. **Store Manager**: Single-location manager. Can edit local inventory pricing, view P&L metrics for their assigned location, manage shifts, override checkout rules (e.g., credit limits), and receive goods receipts.
4. **Cashier**: Frontline terminal operator. Can open/close shifts, perform checkouts, register customers, and print receipts. Cannot edit pricing, void synced sales, or view financial cost margins.
5. **Inventory Manager**: Back-office inventory controller. Can create products, manage variants, trigger stock transfers, view stock logs, and print barcodes. Cannot view financial bank ledgers or payroll details.
6. **Accountant**: Financial compliance operator. Can view general ledgers, sales books, cash books, expense logs, and generate tax/Tally exports. Cannot execute physical stock moves or POS checkout.
7. **Warehouse Staff**: Godown logistics operator. Can mark stock transfers as received and count physical stock levels. No access to costing, margins, or sale records.

---

## 2. Granular Permissions Mapping
The system maps granular access permissions to APIs, commands, and queries.

| Context | Permission | Code Identifier | Super Admin | Owner | Manager | Cashier | Inv Mgr | Accountant | WH Staff |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Platform** | Manage Tenants | `platform:tenants_write` | ✔ | ✘ | ✘ | ✘ | ✘ | ✘ | ✘ |
| **Platform** | Modify Subscriptions | `platform:billing_write` | ✔ | ✔ | ✘ | ✘ | ✘ | ✘ | ✘ |
| **Catalog** | Create/Edit Products | `catalog:products_write` | ✘ | ✔ | ✔ | ✘ | ✔ | ✘ | ✘ |
| **Catalog** | View Cost Prices | `catalog:cost_price_read` | ✘ | ✔ | ✔ | ✘ | ✔ | ✔ | ✘ |
| **Inventory** | Adjust Stock Levels | `inventory:stock_adjust` | ✘ | ✔ | ✔ | ✘ | ✔ | ✘ | ✘ |
| **Inventory** | Initiate Transfers | `inventory:stock_transfer` | ✘ | ✔ | ✔ | ✘ | ✔ | ✘ | ✔ |
| **POS** | Open/Close Shift Sessions| `pos:session_write` | ✘ | ✔ | ✔ | ✔ | ✘ | ✘ | ✘ |
| **POS** | Process Sale Checkout | `pos:sale_create` | ✘ | ✔ | ✔ | ✔ | ✘ | ✘ | ✘ |
| **POS** | Void Completed Sales | `pos:sale_void` | ✘ | ✔ | ✔ | ✘ | ✘ | ✘ | ✘ |
| **CRM** | Create/Edit Customers | `crm:customers_write` | ✘ | ✔ | ✔ | ✔ | ✘ | ✘ | ✘ |
| **CRM** | Override Credit Limits | `crm:credit_override` | ✘ | ✔ | ✔ | ✘ | ✘ | ✘ | ✘ |
| **Finance** | Record Expenses | `finance:expenses_write`| ✘ | ✔ | ✔ | ✘ | ✘ | ✔ | ✘ |
| **Finance** | View Profit & Loss | `finance:reports_read` | ✘ | ✔ | ✔ | ✘ | ✘ | ✔ | ✘ |

---

## 3. Data Scoping & Boundaries
To prevent cashiers or warehouse staff from leaking data, scopes are enforced programmatically:
* **Global Scope**: Super Admins and Business Owners have global access to all records under their tenant namespace.
* **Location Scope**: Store Managers and Warehouse Staff are bound to a specific array of `Location` IDs. Queries for products or transfers enforce:
  `WHERE location_id IN (assigned_locations)`
* **Register/Terminal Scope**: Cashiers are bound to the specific `Session` and physical terminal they are logged into. They cannot query or modify sales outside their active session.
* **Sensitive Field masking**: At the API gateway level, the `cost_price` field is completely stripped from product payloads if the requesting user lacks `catalog:cost_price_read`.
