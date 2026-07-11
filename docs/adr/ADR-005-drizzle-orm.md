# ADR-005: Drizzle ORM over Prisma/TypeORM

## Status
Accepted

## Context
Abstracting PostgreSQL queries reduces the risk of SQL injection and makes repository management easier. However, heavy ORMs like Prisma rely on Rust engines that perform poorly in edge environments or serverless functions, and TypeORM relies heavily on decorators which can obscure database realities.

## Decision
Drizzle ORM is selected for all backend database interactions.

## Consequences
- Edge-compatible and highly performant.
- Provides a SQL-like syntax that maximizes control for complex analytical reports.
- Requires learning a new syntax compared to the current raw `pg` queries.
