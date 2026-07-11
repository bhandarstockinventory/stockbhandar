# ADR-008: Feature Flags over Feature Branches

## Status
Accepted

## Context
Long-lived feature branches result in merge conflicts and slow down the migration. Additionally, we need a way to gate specific modules (like Procurement or Wholesale) based on a customer's subscription tier.

## Decision
All incomplete code or tier-restricted modules will be merged directly into `main` behind a Feature Toggle (e.g., using LaunchDarkly or a custom flag service).

## Consequences
- Enables continuous integration and delivery.
- Allows sales teams to instantly upgrade customers without deploying code or requiring app restarts.
- Requires disciplined cleanup of stale flags.
