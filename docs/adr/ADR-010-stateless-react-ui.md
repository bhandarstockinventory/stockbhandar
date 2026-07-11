# ADR-010: Stateless React UI

## Status
Accepted

## Context
Complex React components (like `BillingScreen`) that manage their own database queries, layout states, and cart calculations become unmaintainable "God Components."

## Decision
React components will be stateless presentation layers. They will strictly use hooks for data fetching (TanStack Query) or global UI state (Zustand). No business logic `if/else` checks will reside in `.tsx` files.

## Consequences
- UI components become trivially testable and highly reusable across platforms.
- Forces developers to extract logic into Application Services and Domain entities before rendering.
