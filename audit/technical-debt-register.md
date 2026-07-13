# Technical Debt Register

List of accumulated technical debt and development shortcuts.

| ID | Component | Debt Description | Refactor Effort | Priority |
|---|---|---|---|---|
| **TD-01** | Global | Circular package dependency cycle between `@app/repositories` and `@app/inventory` blocks Turborepo compilation. | Medium (Move interfaces to Domain packages) | **High** |
| **TD-02** | Platform | Excess use of `// @ts-nocheck` in core files masks typing issues and hides compile-time errors. | Medium (Define strict TypeScript types) | **High** |
| **TD-03** | Sales | Unit test suite depends on missing domain classes (`POSSession.ts` and `SaleItem.ts`). | Low (Delete stale tests or recreate missing classes) | **Medium** |
| **TD-04** | Sync | Two sync engines running at the same time on the client, fighting over the database. | Medium (Merge sync systems into the event outbox) | **High** |
| **TD-05** | Procurement| Lack of `AggregateRoot` pattern for PO, GRN, and Supplier aggregates. | High (Rewrite procurement with outbox/events) | **Low** |
