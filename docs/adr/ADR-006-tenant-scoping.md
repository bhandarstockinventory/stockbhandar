# ADR-006: Tenant Scoping via Middleware

## Status
Accepted

## Context
The platform is multi-tenant SaaS. Accidentally leaking one business's data to another is the highest possible security risk. Manually appending `WHERE business_id = ?` to every query relies entirely on human discipline.

## Decision
Multi-tenancy will be implemented logically using a `tenant_id` column on all tables. A Fastify middleware will inject this ID into the request context. The Drizzle ORM database layer will be wrapped to automatically inject `.where(eq(table.tenantId, ctx.tenantId))` on every query.

## Consequences
- Physical segregation (schema-per-tenant) is avoided, scaling infinitely for free-tier users.
- Developers cannot accidentally fetch unfiltered data unless explicitly using a system-level bypass context.
