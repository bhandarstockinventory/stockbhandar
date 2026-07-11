# ADR-007: BullMQ for Asynchronous Processing

## Status
Accepted

## Context
Synchronous execution of heavy tasks (PDF generation, bulk inventory sync, complex webhooks) during a checkout API call dramatically slows down the response time, degrading the POS experience.

## Decision
All side-effects and heavy lifting will be offloaded to Redis-backed BullMQ workers.

## Consequences
- Keeps Fastify API response times under 50ms for optimal perceived performance.
- Requires managing Redis infrastructure and robust error-handling/DLQ (Dead Letter Queue) strategies for failed jobs.
