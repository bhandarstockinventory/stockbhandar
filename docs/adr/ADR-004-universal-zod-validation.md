# ADR-004: Universal Zod Validation

## Status
Accepted

## Context
TypeScript types are erased at runtime. API payloads or database query results that drift from their expected types can cause silent, catastrophic failures. 

## Decision
Zod will be used as the single source of truth for boundary validation (Forms, API Requests, Sync Payloads). Types will be inferred from Zod schemas using `z.infer<>`.

## Consequences
- Absolute runtime safety mirroring TypeScript compile-time expectations.
- Requires standardizing error handling logic across all Fastify routes and React forms to parse Zod errors consistently.
