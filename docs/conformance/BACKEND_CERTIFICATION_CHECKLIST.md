# Retail OS V2 Backend Certification Checklist

This checklist acts as the gate verification criteria for the Retail OS V2 backend. The backend will be frozen and frontend page development will resume *only* when every item in this checklist is marked **PASS**.

---

## 1. Context Verification Checklist

### A. Retail OS Platform Context
* [ ] **Identity** (Pass/Fail): User registration commands execute; security tokens verify user properties.
* [ ] **Permissions** (Pass/Fail): Granular permission guards return `403 Forbidden` on unauthorized endpoint access.
* [ ] **Subscriptions** (Pass/Fail): Feature flags toggle and gate access to pricing modules.
* [ ] **Audit Logs** (Pass/Fail): Database transactions capture the executing `actorId` and `tenantId`.
* [ ] **Settings** (Pass/Fail): Multi-store configurations persist correctly.

### B. Master Data Context
* [ ] **Catalog** (Pass/Fail): All catalog entities (Products, Brands, Categories, Tax profiles) are keyed using UUIDs.
* [ ] **Pricing** (Pass/Fail): Multi-tier Price Lists return values according to currency rules.
* [ ] **Taxes** (Pass/Fail): Tax tables map HSN and SAC lookup codes.

### C. Inventory Context
* [ ] **Stock Move Ledger** (Pass/Fail): Current stock matches the sum of immutable ledger move rows.
* [ ] **Adjustments** (Pass/Fail): Adjustments write reversing entries instead of mutating stock values directly.
* [ ] **Transfers** (Pass/Fail): Inter-godown transfers route correctly through transit locations.
* [ ] **Count** (Pass/Fail): Physical counts log inventory logs.

### D. CRM Context
* [ ] **Customers** (Pass/Fail): Profiles resolve and track customer due balances.
* [ ] **Khata Credit** (Pass/Fail): Checkout blocks transactions if credit limits are breached.
* [ ] **Loyalty** (Pass/Fail): Loyalty points calculations verify.

### E. Store Operations Context (POS)
* [ ] **Sessions** (Pass/Fail): POS checkout is blocked unless cashier session status is `OPEN`.
* [ ] **Checkout Command** (Pass/Fail): Cartesian item prices and CGST/SGST taxes calculate correctly in handler pipeline.
* [ ] **Payments** (Pass/Fail): Ledger cash entries post accurately.
* [ ] **Returns** (Pass/Fail): Returns verify original invoice items and restore stock counts.
* [ ] **Register Shifts** (Pass/Fail): Drawer expected cash balances reconcile with physical counts.

### F. Compliance & Indian Accounting Context
* [ ] **GST splitting** (Pass/Fail): CGST + SGST vs IGST split automatically based on customer state address.
* [ ] **General Ledger** (Pass/Fail): Balanced double-entry logs commit on checkout.
* [ ] **Expenses** (Pass/Fail): Daily expenses post ledger logs.
* [ ] **CA Reports** (Pass/Fail): JSON exports matching GSTR-1 and GSTR-3B filings extract correctly.

---

## 2. Infrastructure Verification Checklist

### A. Offline & Synchronization
* [ ] **Client Outbox** (Pass/Fail): Client transactions persist to the local outbox.
* [ ] **Push Endpoint** (Pass/Fail): Sync pushes batches and resolves idempotency.
* [ ] **Pull Endpoint** (Pass/Fail): Client pulls server changes since watermark.
* [ ] **Conflict Resolution** (Pass/Fail): LWW metadata and delta stock summation merging verify.

### B. Printing & Formatting
* [ ] **ESC/POS** (Pass/Fail): Binary receipt print jobs output to thermal hardware.
* [ ] **PDF Invoicing** (Pass/Fail): A4 PDF GST invoices match regulatory templates.

### C. Performance & SLA Benchmarks
* [ ] **Local DB Latency** (Pass/Fail): Local SQLite product lookups execute in under **10ms**.
* [ ] **Cloud API Latency** (Pass/Fail): Server queries and commands complete in under **50ms**.
* [ ] **Test Coverage** (Pass/Fail): Unit and integration tests verify at 100% domain rule coverage.
