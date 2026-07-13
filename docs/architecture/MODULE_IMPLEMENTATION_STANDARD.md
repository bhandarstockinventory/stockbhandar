# Module Implementation Standard

This document establishes the mandatory folder structure, naming conventions, and layer patterns that every module in Retail OS V2 must conform to. No module may deviate from this standard.

---

## 1. Directory Structure Template

Every module package under `packages/<module_name>` must implement the following directory layout:

```text
packages/<module_name>/src/
├── domain/                      # Domain Core Layer (Pure TypeScript)
│   ├── aggregates/              # Aggregate Roots & Entities
│   ├── value-objects/           # Primitives (e.g. Price, SKU)
│   ├── events/                  # Domain Event definitions
│   ├── policies/                # Executable Business Rules (Domain Policies)
│   └── exceptions/              # Module-specific Domain Exceptions
│
├── application/                 # Application Use Cases Layer
│   ├── commands/                # Command DTOs & Validation
│   ├── queries/                 # Query DTOs & View Models
│   ├── handlers/                # Command & Query Handlers
│   └── services/                # Application Services
│
├── infrastructure/              # Infrastructure Layer (Adapters)
│   ├── persistence/             # Repository Implementations
│   │   ├── postgres/            # PgRepository implementation
│   │   └── sqlite/              # Local SQLite/Dexie implementation
│   └── messaging/               # Event Consumers & Outbox Workers
│
├── projections/                 # Read Model Projections
│   ├── builders/                # Event Subscribers updating read tables
│   └── models/                  # Denormalized Read Model Schemas
│
└── index.ts                     # Module public API entry point
```

---

## 2. Coding Standards and Naming Conventions

### A. Commands and Queries
* Command files must use the suffix `Command.ts` and declare their payload properties as immutable read-only fields.
* Command handlers must implement the `ICommandHandler<TCommand>` interface:
  ```typescript
  export class CompleteSaleHandler implements ICommandHandler<CompleteSaleCommand> {
    async handle(command: CompleteSaleCommand): Promise<Result<void>> { ... }
  }
  ```

### B. Repositories
* Repository interfaces are defined in the `domain/` directory.
* PostgreSQL and SQLite adapter implementations reside in the `infrastructure/` directory.
* Direct SQL queries, DB drivers, or Drizzle imports are **strictly forbidden** inside the `domain/` and `application/` directories.

### C. Testing Mappings
* Unit tests for aggregates and policies reside in the same folder as the target files with the `.spec.ts` suffix.
* Use case integration tests reside in `packages/<module_name>/test/integration/`.
* Mock libraries are prohibited for repository testing. Database integration tests must target a real in-memory PGlite or SQLite instance.
