# ADR-002: Inventory Uses Event-Driven Stock Moves

## Status
Accepted

## Context
Directly mutating a `stock` integer column during high-concurrency checkout leads to race conditions, lost updates, and zero auditability if a discrepancy is found.

## Decision
Inventory stock levels will not be a mutable column. Stock will be a calculated sum of immutable `StockMove` records. A stock deduction from a sale will result in an event (`SaleCompleted`) that triggers a `StockMove` (-X) asynchronously.

## Consequences
- Perfect audit trail required for enterprise auditing.
- No race conditions during concurrent checkouts.
- Fetching stock levels may require more computational power (summing rows vs reading a scalar), offset by materialized views or caching.
