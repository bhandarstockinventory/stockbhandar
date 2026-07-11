# ADR-009: Strict Layered Architecture

## Status
Accepted

## Context
Business logic currently lives inside UI components and HTTP controllers, making it impossible to share code between the mobile app, web app, and backend workers.

## Decision
The architecture will strictly enforce dependencies pointing inwards: `UI -> Application Services -> Domain Logic -> Repositories`.

## Consequences
- Ensures core business logic (e.g., tax calculation) can be executed in a mobile worker thread or a backend API using the exact same pure TypeScript class.
- Increases the number of files (boilerplate) compared to the V1 monolith.
