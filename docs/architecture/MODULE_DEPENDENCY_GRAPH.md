# Module Dependency Graph

This document defines the auditing rules to verify package dependencies across the monorepo. It ensures clean boundaries, prevents circular references, and blocks infrastructure leaks.

---

## 1. Import Rules Auditing Grid

Dependencies are validated using the following rule matrices:

| Package Area | Allowed Imports | Forbidden Imports | Violation Type |
| :--- | :--- | :--- | :--- |
| **Domain Layer** | `@app/shared` | `@app/infrastructure`, `drizzle-orm`, `dexie`, `express`, `@app/application` | **Infrastructure / Layer Leak** |
| **Application Layer** | `@app/shared`, `@app/domain` | `@app/infrastructure`, `express`, `fastify`, `@app/database` | **Infrastructure Leak** |
| **Infrastructure Layer**| `@app/shared`, `@app/domain`, `@app/application` | Direct UI controller imports, other module repositories | **Circular / Repository Bypass** |
| **Sync Context** | `@app/shared`, `@app/platform` | Bounded context aggregates (e.g. Sales, Accounting) | **Domain Leak** |

---

## 2. Mandatory Verification Gates

To pass build validation, packages must satisfy the following checks:

### Check 1: Circular Dependency Check (PASS/FAIL)
* **Rule**: No circular imports are allowed (e.g., `packages/sales` imports `packages/inventory` while `packages/inventory` imports `packages/sales`).
* **Verification**: Checked using `madge` dependency analysis.

### Check 2: Domain Purity Check (PASS/FAIL)
* **Rule**: Files under `packages/*/src/domain/` must contain only pure logic. Imports of frameworks (e.g. Drizzle, Dexie, React, Fastify) are forbidden.
* **Verification**: Checked using AST analysis rules.

### Check 3: Read-Model Isolation (PASS/FAIL)
* **Rule**: Query handlers must read from projections only. Query handlers are barred from executing SQL writes or calling repository `.save()` methods.
* **Verification**: Checked using layer audits.

### Check 4: Cross-Module Boundary Isolation (PASS/FAIL)
* **Rule**: Cross-module communication must occur via outbox events. POS logic is barred from directly importing and calling accounting repositories.
* **Verification**: Checked using package import verification rules.
