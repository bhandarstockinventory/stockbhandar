# Retail OS V2 Engineering Handbook

This handbook defines the development standards, file structures, package dependency trees, testing thresholds, and architectural guidelines that developers must follow.

---

## 1. Frontend Architecture: Feature-Sliced Design (FSD)
To prevent `apps/mobile` and `apps/web` from becoming cluttered, all UI structures follow **Feature-Sliced Design** conventions. Files are organized into structural layers:

```text
src/
├── app/               # App entry points, global providers, routing config.
├── pages/             # Page components that assemble features.
├── features/          # Domain-specific interactive slices (e.g. pos, crm, inventory).
│   ├── pos/
│   │   ├── components/# POS specific UI (Numpad, CartItem, ReceiptPreview).
│   │   ├── store/     # Zustand stores (useCartStore).
│   │   └── hooks/     # Custom hooks for state or barcode listeners.
│   └── crm/
├── shared/            # Reusable UI primitives, theme tokens, HTTP clients.
│   ├── ui/            # Buttons, dialogs, dropdowns.
│   └── api/           # Base query handlers, Axios / fetch client.
```

### Non-Negotiable Frontend Rules
1. **Zustand for Client State**: Avoid React Context for high-frequency updates (e.g., cart operations, search terms). Zustand must be used to ensure fine-grained rendering performance.
2. **FlashList for Collections**: Standard lists displaying search lookups or transaction logs must use `@shopify/flash-list` instead of React Native's `FlatList`, specifying a precise `estimatedItemSize` to guarantee a consistent $60\text{ FPS}$.
3. **Zod Form Validation**: All form components must validate inputs using Zod schemas matching backend API constraints before command dispatch.

---

## 2. Backend Architecture: Clean Layers
The backend is structured into four concentric layers. Dependencies must only point inwards:

$$\text{Infrastructure} \longrightarrow \text{Repositories (Interfaces)} \longrightarrow \text{Application Services} \longrightarrow \text{Domain Models}$$

1. **Domain Models**: Contains pure business aggregates (e.g., `Product`, `Sale`), value objects, and domain rules. It has zero external dependencies (no ORMs, no libraries except primitives).
2. **Application Services**: Orchestrates use cases (e.g., command handlers). Fetches models from repositories, invokes domain methods, and commits changes.
3. **Repository Interfaces**: Defines data access contracts.
4. **Infrastructure Layer**: Implements repository interfaces (Drizzle ORM for PostgreSQL on backend API; SQLite wrappers on client). Handles controllers, event consumers, and external APIs.

---

## 3. Monorepo Package Dependencies (DAG)
The project is organized as a PNPM workspace. Circular dependencies are forbidden. The dependency graph must strictly form a Directed Acyclic Graph (DAG):

```text
apps/* (mobile, web) ────► packages/* (inventory, sales, crm, finance)
                                  │
                                  ▼
                          packages/repositories
                                  │
                                  ▼
                          packages/database
                                  │
                                  ▼
                          packages/platform (core types)
```
* **Dependency Constraint**: A domain package (e.g. `packages/inventory`) cannot import from another domain package (e.g. `packages/sales`) directly. Cross-domain interactions are decoupled via **Domain Events** emitted to the shared Event Bus.

---

## 4. Testing Thresholds & Standards
* **Domain aggregate logic**: Must maintain **100% unit test coverage** (e.g., tax calculation splits, payment sufficiency checks, pricing pipelines).
* **Command Handlers**: Require integration tests mocking database operations via in-memory SQLite to verify transaction rollback behavior.
* **Sync Engine**: Requires integration test runs simulating offline transaction queue insertions, network disconnection, reconnection, and conflict resolution (LWW and Delta Summing).
* **Command**: Run tests via `pnpm test`.

---

## 5. Architectural Decision Record (ADR) Standards
Any change to database schemas, framework selections, or structural execution patterns must be documented via an Architecture Decision Record (ADR) located under `docs/adr/`.
* **ADR Template Requirements**: Title, Context (Why are we looking at this?), Decision (What was decided?), Rationale (Why this choice?), and Consequences (Trade-offs made).
