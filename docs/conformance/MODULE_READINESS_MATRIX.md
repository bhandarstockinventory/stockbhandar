# Retail OS V2 Module Readiness Matrix

This matrix evaluates the implementation status of all system modules. It identifies completion percentages, active blockers, priorities, dependencies, and recovery actions.

---

## 1. Platform Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Identity** | 60% | Mixed PK types (integers vs UUIDs). | P0 | None | Convert `users.id` and relations to UUIDs. |
| **Permissions** | 50% | Granular permission gates missing in routes. | P0 | Identity | Implement RBAC check pre-handlers on all Fastify routes. |
| **Subscriptions**| 40% | Entitlements not integrated with API context. | P0 | Platform | Build tenancy resolution middleware verifying plan tiers. |
| **Feature Flags** | 30% | Entitlement overrides missing database schema. | P0 | Subscriptions| Create `tenant_feature_flags` table and config loaders. |
| **Audit** | 20% | Outbox tables exist but logs lack actor details.| P0 | Identity | Integrate `actorId` extraction in UoW commit interceptors. |
| **Settings** | 50% | Settings table lacks multi-store configuration. | P0 | Platform | Add `store_id` to settings schema. |
| **Notifications** | 10% | Email/SMS integrations not implemented. | P0 | Platform | Setup BullMQ email dispatch queues. |
| **Printing** | 15% | ESC/POS binary formatters missing. | P0 | Platform | Create standard thermal receipt formatter library. |
| **Search** | 30% | No FTS5 indexing on SQLite database. | P0 | Platform | Implement search projection builders. |
| **Sync** | 20% | Pull endpoint missing; mocked replication code. | P0 | Platform | Implement `/sync/pull` route and client fetch handlers. |

---

## 2. Catalog Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Products** | 80% | Barcodes are in separate table using serial PKs. | P1 | Platform | Refactor `product_barcodes` and `products` to use UUIDs. |
| **Categories** | 70% | Serial integer PKs in Postgres schema. | P1 | Platform | Refactor `categories.id` to UUID. |
| **Brands** | 70% | Serial integer PKs in Postgres schema. | P1 | Platform | Refactor `brands.id` to UUID. |
| **Variants** | 40% | Not implemented in local SQLite databases. | P1 | Products | Add variants text column to client table. |
| **Units** | 60% | Precision columns use integers vs decimals. | P1 | Platform | Sync Precision mapping in SQLite. |
| **Pricing** | 50% | Multi-tier Price Lists use serial integer PKs. | P1 | Products | Refactor price list schemas to use UUIDs. |
| **Taxes** | 40% | Tax profiles use integer PKs. | P1 | Platform | Refactor tax rate tables to use UUIDs. |

---

## 3. Inventory Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Stock** | 40% | Repository uses invalid `parseInt` UUID check. | P2 | Catalog | Remove integer parsing in `PgInventoryRepository`. |
| **Adjustments** | 30% | Event triggers do not fire outbox updates. | P2 | Stock | Route adjustments through Outbox table. |
| **Transfers** | 10% | Godown transfer flows missing. | P2 | Stock | Implement inter-godown transfer command handlers. |
| **Count** | 0% | Physical inventory count module missing. | P2 | Stock | Build audit count command handlers. |
| **Warehouses** | 50% | Locations schema uses integer primary keys. | P1 | Platform | Convert `locations.id` to UUID. |
| **Reservations** | 0% | Stock reservation engine missing. | P2 | Stock | Create stock reservation tracking tables. |
| **Ledger** | 40% | Event-sourced Stock Move checks are bypassed. | P2 | Stock | Enforce stock ledger sum calculation as source of truth. |

---

## 4. CRM Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Customers** | 80% | Schema references integer business IDs. | P4 | Platform | Refactor relations to UUID. |
| **Loyalty** | 0% | Points engine completely missing. | P4 | Customers | Implement loyalty points calculation engine. |
| **Credit** | 30% | Credit limit checks bypassed on client app. | P4 | Customers | Add credit limit verification logic to checkout command. |
| **Notes** | 0% | Notes tracking table missing. | P4 | Customers | Add timeline and notes table. |
| **History** | 20% | Purchase history ledger missing on client. | P4 | Customers | Build history projection table. |

---

## 5. POS Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Cart** | 90% | Zustand cart handles no tax calculation. | P5 | Catalog | Route cart calculations to domain `Sale` aggregate. |
| **Payments** | 70% | Payments table uses serial integer PKs. | P5 | Platform | Refactor payments schema to UUID. |
| **Discounts** | 60% | Discounts computed in UI instead of domain. | P5 | Platform | Move discount rules to `Sale` domain aggregate. |
| **Taxes** | 30% | CGST/SGST splits computed in UI hooks. | P5 | Accounting | Move tax splitting rules to `TaxService`. |
| **Receipts** | 20% | Thermal invoice formatting missing. | P5 | Printing | Implement receipt string layout formatters. |
| **Returns** | 10% | Reversing stock/sales handlers missing. | P5 | Inventory | Implement sales return command handlers. |
| **Sessions** | 40% | Session validation bypassed in routes. | P5 | Platform | Add active session checks to POST route pre-handlers. |

---

## 6. Accounting Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **GST** | 20% | Calculations occur in client UI, not backend. | P6 | Platform | Build backend GST calculation service. |
| **Ledgers** | 0% | Double-entry posting rules missing. | P6 | Platform | Build General Ledger ledger services. |
| **Expenses** | 50% | Expenses schema uses integer primary keys. | P6 | Platform | Convert `expenses.id` to UUID. |
| **Journals** | 0% | Day Book ledger completely missing. | P6 | Ledgers | Build Journal posting routines. |
| **Cash Book** | 0% | Cash book tracking missing. | P6 | Ledgers | Build Cash Book ledger handlers. |
| **P&L** | 10% | Formula logic is coded directly in web UI. | P6 | Ledgers | Move P&L calculations to reports query handler. |
| **Balance Sheet** | 0% | Balance sheet projection missing. | P6 | Ledgers | Implement balance sheet projections. |

---

## 7. Dashboard & Analytics Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Analytics** | 30% | Analytics are run using slow direct database queries.| P7 | POS, Inventory| Implement denormalized read model tables. |
| **Reports** | 20% | Reports logic coded directly in route controller. | P7 | POS, Inventory| Migrate reports queries to Query Handlers. |

---

## 8. Super Admin Modules

| Module / Area | Implemented % | Blocking Issues | Priority | Dependencies | Recovery Recommendation |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Tenants** | 30% | Tenant mapping missing in schema. | P8 | Platform | Create central tenant registry tables. |
| **Subscriptions**| 20% | Plan pricing tiers missing. | P8 | Platform | Build billing cycle webhook handlers. |
| **Billing** | 10% | Cloud invoicing missing. | P8 | Platform | Setup customer billing logs. |
| **Module Licensing**| 20% | Runtime gating rules not active. | P8 | Platform | Build module gating checks in gateways. |
