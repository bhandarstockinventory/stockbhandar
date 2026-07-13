# 2. Procurement Context as Canonical Reference Architecture

## Status
Approved

## Context
As the Retail OS platform expands, we need a single, consistent standard of architectural excellence across all bounded contexts (CRM, POS, Accounting, Analytics, etc.).

## Decision
We establish the refactored Procurement bounded context as the canonical reference implementation of the system.
- All aggregate roots must use optimistic concurrency versions.
- All repository interfaces must support Specification-based queries exclusively.
- All integration events must embed schema and event versioning inside metadata.
- Cross-context mutations must run asynchronously via out-of-transaction event handlers.
- Domain exceptions must replace generic errors.

## Consequences
- Every new context must match or exceed these quality gates.
- Future modules can be generated from standard template structures and must pass automated certification before logic is added.
