# Runtime Event Traces

This document traces the propagation of domain events.

---

### Trace 1: Product Created (Use Case vs UI Projection Subscription)
```
CreateProduct.execute()
  â†“
eventBus.publish('ProductCreated', { payload })
  â†“
InMemoryEventBus routes event
  â†“
Does any projection subscribe to 'ProductCreated'? -> âŒ NO
  â†“
[Event Discarded]
  
Meanwhile:
POSCatalogProjection subscriptions:
  - eventBus.subscribe('CatalogProductCreated', ...) -> âŒ NEVER FIRES
```
- **Status**: **FAIL**
- **Confidence**: 100%
- **Impact**: POS search index is not updated when a product is created, leaving the POS catalog empty at runtime.

---

### Trace 2: Sync Replication (Client to Postgres Event Push)
```
SyncEngine (db/SyncEngine.ts)
  â†“
POST /v2/sync/push (events: [CatalogProductCreatedEvent])
  â†“
ReplicationApplicationService.processBatch()
  â†“
tx.insert(events).values(CatalogProductCreated) -> âœ… SUCCESS (Persisted to raw event store)
  â†“
projectEvent(CatalogProductCreatedEvent)
  â†“
Switch (event.aggregateType) -> 'CatalogProduct'
  â†“
Matches 'Product' case? -> âŒ NO (Falls through to default)
  â†“
[Event Ignored. Postgres products table is NOT updated]
```
- **Status**: **FAIL**
- **Confidence**: 100%
