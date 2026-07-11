# ADR-003: Monorepo with PNPM Workspaces

## Status
Accepted

## Context
The platform requires sharing business logic, validation schemas, and UI components across a mobile app, web dashboard, and backend API. Managing multiple repositories leads to version drift and complicated PR processes.

## Decision
All apps, services, and shared packages will live in a single repository managed by PNPM Workspaces and Turborepo for efficient caching and pipeline orchestration.

## Consequences
- Shared Zod validation schemas across frontend and backend guarantee API contracts are never broken silently.
- Single atomic commits can update an API endpoint and the mobile app simultaneously.
- Requires strict dependency boundary rules to prevent package entanglement.
