# Bounded Context Design: Reference Checklist

This document defines the "Gold Standard" architectural and implementation patterns that every bounded context within the Retail OS must satisfy. Use this as a checklist before certifying any module.

---

## 1. Domain Layer Encapsulation
- [ ] Aggregate state is strictly private (`private _state: StateType`).
- [ ] No public mutable properties or generic state object getters are exposed on the aggregate.
- [ ] Read-only getter functions are used to query specific properties (`user.id`, `user.phone()`).
- [ ] Aggregates do not invoke global crypto/time methods (e.g. `Date.now()`, `crypto.randomUUID()`). Instead, date and ID parameters are generated in the application layer (via injected `IClock` and `IIdGenerator` services) and passed in.
- [ ] Domain logic validations throw typed context exceptions extending `DomainError`, never generic JS `Error` instances.
- [ ] All aggregate state mutations occur exclusively within aggregate methods, and increment the aggregate's `version` counter.

## 2. Platform Event-Outbox Pipeline
- [ ] Domain events are subclassed from the abstract `DomainEvent` class, not defined as generic JavaScript objects.
- [ ] The application handlers do not directly reference the `EventStore` or `Outbox`.
- [ ] Event stores and outbox messages are automatically persisted and managed by the repository base class during `.save(aggregate, version, tx)`.
- [ ] Write operations run within the safety of the `IUnitOfWork.execute(async tx => { ... })` execution runner block.

## 3. CQRS Read/Write Segregation
- [ ] Write operations return either `void` or simple Application DTOs (e.g., `AuthenticationResultDTO`), never active domain aggregates.
- [ ] Queries are directed against flat projections (`UserProjection`) optimized for presentation, never read directly from domain write aggregates.
- [ ] Interface types (like `IUserRepository` or `IProjectionRepository`) are defined in the context, and concrete database helpers live in `@app/repositories`.

## 4. Certification & Scale Verification
- [ ] Unit and integration tests verify policy violations, aggregate mutation events, and session lifecycles.
- [ ] Performance and capacity scale tests simulate operations up to 500,000 records to certify performance limits.
- [ ] Complete workspace builds succeed cleanly (`pnpm -r build` passes).
