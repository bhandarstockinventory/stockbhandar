# Generated Architecture Audit Compliance Report

*Generated automatically on: 2026-07-13T21:27:58.775Z*

This report outlines the results of the 20+ automated architectural checks across our codebase.

| Check ID | Rule | Category | Status | Details |
| :---: | :--- | :--- | :---: | :--- |
| D01 | **No UUID generation inside domain** | Domain | 🟢 PASS | No random UUID generation found inside domain models. |
| D02 | **No Date.now() or new Date() inside domain state mutators** | Domain | 🟢 PASS | Domain logic uses injected/parameter timestamps correctly. |
| D03 | **No crypto library usage inside domain** | Domain | 🟢 PASS | Domain has no direct crypto imports. |
| D04 | **No infrastructure or DB adapters imported in domain** | Domain | 🟢 PASS | Domain layer is free of infrastructure packages. |
| D05 | **No HTTP clients imported in domain** | Domain | 🟢 PASS | No HTTP client libraries found in domain. |
| D06 | **No raw SQL statements in domain** | Domain | 🟢 PASS | No raw SQL strings inside domain models. |
| D07 | **No filesystem modules in domain** | Domain | 🟢 PASS | No filesystem interactions inside domain. |
| A01 | **Command handler separation (CQS)** | Application | 🟢 PASS | Command handlers respect CQS boundaries. |
| A02 | **Application services act as Orchestrator, not Decision Maker** | Application | 🟢 PASS | Application services orchestrate; domain models/policies decide. |
| R01 | **Repositories use Specifications only** | Repositories | 🟢 PASS | Repositories use Specification queries. |
| R02 | **Tenant isolation enforcement** | Repositories | 🟢 PASS | All aggregates verify tenant isolation boundaries. |
| R03 | **Optimistic concurrency versioning** | Repositories | 🟢 PASS | Optimistic concurrency versions are defined in all aggregate roots. |
| I01 | **Events are schema versioned in metadata** | Integration | 🟢 PASS | All domain events support integration schema versioning. |
| I02 | **No synchronous cross-context mutations inside transactions** | Integration | 🟢 PASS | Cross-context integrations use asynchronous EventBus/Outbox patterns. |
| I03 | **No Domain Event imports outside producer context** | Integration | 🟢 PASS | Domain events are completely private to their bounded contexts. |
| I04 | **Every Integration Event registered in EventRegistry** | Integration | 🟢 PASS | All integration events are documented in the EventRegistry. |
| I05 | **Every Integration Event has Golden JSON fixture** | Integration | 🟢 PASS | All integration events maintain Golden JSON serialization fixtures. |
| I06 | **Every Integration Event has corresponding Mapper** | Integration | 🟢 PASS | All integration events have active mapper implementations. |
| I07 | **No direct EventBus subscriptions across bounded contexts** | Integration | 🟢 PASS | All cross-context routing uses the IntegrationEventBus interface. |
| F01 | **No repository or direct database imports in UI components** | Frontend | 🟢 PASS | UI components utilize clean hooks and query APIs. |
