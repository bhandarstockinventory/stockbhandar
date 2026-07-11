# ADR-001: Offline First Architecture

## Status
Accepted

## Context
Indian retail environments, particularly small businesses (Kirana stores), frequently experience unreliable internet connectivity. A cloud-only POS system would block checkout flows and damage the user experience when connections drop.

## Decision
We will use a local SQLite database (via `expo-sqlite` on Mobile) and IndexedDB (on Web) as the primary read/write store. All mutations execute locally first and queue synchronization payloads for background processing.

## Consequences
- Checkout speed is virtually instantaneous (0ms network latency).
- Introduces complexity in sync conflict resolution.
- Requires maintaining two database schemas (PostgreSQL on the server + local equivalents on the client).
