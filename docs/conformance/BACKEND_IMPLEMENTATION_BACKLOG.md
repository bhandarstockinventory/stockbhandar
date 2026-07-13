# Retail OS V2 Backend Recovery Backlog

This backlog lists the platform recovery and backend conformance tasks ordered strictly by their technical dependencies.

---

## 1. Dependency Analysis & Topological Order

```text
  Platform Context (P0)
   ├── Identity, Permissions, Subscriptions
   └── Offline Sync Engine, Printing, Local DB
             │
             ▼
  Master Data Context (P1)
   └── Catalog (UUID updates), Locations, Taxes, Price Lists
             │
             ▼
  Inventory Context (P2)
   └── Stock moves, ledger calculation, Godown transfers
             │
             ▼
  Procurement Context (P3)
   └── Suppliers AP ledger, Purchase Orders, GRNs
             │
             ▼
  CRM Context (P4)
   └── Customer Khata ledger, credit risk limits
             │
             ▼
  Store POS Context (P5)
   └── Register sessions, checkout validation, returns
             │
             ▼
  Indian Accounting Context (P6)
   └── CGST/SGST/IGST splitting, Day Book journals, Trial Balance
             │
             ▼
  Dashboard Context (P7)
   └── Denormalized read projections, profit/loss analysis
             │
             ▼
  Super Admin Context (P8)
   └── SaaS tenant provisioning, subscription webhooks
```

### Dependency Justifications
1. **P0 (Platform) must run first**: You cannot route commands or queries without a working Command/Query Bus, and you cannot secure routes or query databases without Tenant scoping, User Identity, and basic Local Database tables.
2. **P1 (Master Data) depends on P0**: Product catalog records require Location and Tax profile references before they can be instantiated.
3. **P2 (Inventory) depends on P1**: Stock movements and ledger calculations cannot occur without active products, locations, and units.
4. **P3 (Procurement) depends on P2**: Suppliers and POs require inventory items and locations (godowns) to write purchase registers and receive stock.
5. **P4 (CRM) depends on P2**: Khata transactions must reference specific store locations and products.
6. **P5 (POS) depends on P2 & P4**: POS billing requires active catalog prices, active cashier register sessions, and customer credit limit validations.
7. **P6 (Accounting) depends on P3 & P5**: Financial registers (Sales and Purchase registers) are populated directly from finalized checkout and GRN transaction logs.
8. **P7 (Dashboard) depends on P6**: The live dashboard P&L is calculated by subtracting ledger expenses and COGS from net sales revenues.
9. **P8 (Super Admin) depends on P0**: SaaS billing operates on top of established Tenant and Subscription database entities.

---

## 2. Prioritized Backlog Matrix

| Priority | Area / Task | Dependencies | Estimated Complexity | Risk | Can Run In Parallel |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **P0** | Refactor relational DB schemas to UUID PKs. | None | Medium | High | No |
| **P0** | Add outbox and eventStore tables to Local DB. | None | Low | Medium | Yes (with DB schema) |
| **P0** | Implement Redis/Postgres bus idempotency. | None | Low | Low | Yes |
| **P0** | Implement Fastify tenant scoping pre-handlers. | Identity | Medium | Medium | No |
| **P0** | Connect Replication Sync push & pull endpoints. | Local DB | High | High | No |
| **P0** | Implement ESC/POS printer formatter library. | None | Medium | Low | Yes |
| **P1** | Update Catalog entities to support UUID references.| Platform | Low | Low | No |
| **P1** | Standardize Tax rate and Price List structures. | Platform | Low | Low | Yes |
| **P2** | Fix `parseInt` conversions in Inventory repo. | Catalog | Low | Low | No |
| **P2** | Implement event-sourced stock move handlers. | Catalog | Medium | Medium | No |
| **P3** | Implement Supplier AP ledger posting services. | Inventory | Medium | Low | No |
| **P3** | Implement PO approvals & GRN stock count gates. | Inventory | High | Medium | No |
| **P4** | Implement Khata credit limit check command. | Platform | Low | Low | Yes (with Supplier AP)|
| **P5** | Implement Register shift sessions validation. | Platform | Medium | Low | Yes |
| **P5** | Build POS Sale checkout aggregate commands. | Inventory, CRM | High | High | No |
| **P6** | Implement Indian GST CGST/SGST/IGST splits. | POS | Medium | High | No |
| **P6** | Build General Ledger ledger matching service. | POS, Procurement| High | High | No |
| **P7** | Build denormalized Dashboard projections. | Accounting | Medium | Low | Yes |
| **P8** | Implement SaaS tenant signup & webhooks. | Platform | Medium | Low | Yes |
