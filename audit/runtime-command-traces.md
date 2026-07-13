# Runtime Command Traces

This document details the exact execution traces of commands through the backend API.

---

### Trace 1: Create Product (Direct Backend API POST `/v2/products`)
```
Client POST /v2/products
  â†“
Fastify Route Handler (products.ts)
  â†“
CreateProduct.execute()
  â†“
productRepo.save(aggregate)
  â†“
PgProductRepository.save(product) -> âŒ THROWS "save() is deprecated. Backend uses upsertSnapshot() as Event Consumer."
  â†“
[CRASH - 500 Response]
```
- **Status**: **FAIL**
- **Confidence**: 100%

---

### Trace 2: Checkout (Direct Backend API POST `/v2/sales/checkout`)
```
Client POST /v2/sales/checkout
  â†“
Fastify Route Handler (sales.ts)
  â†“
fastify.registry.completeSaleWorkflow.execute() -> âŒ TYPEERROR "Cannot read properties of undefined (reading 'execute')"
  â†“
[CRASH - 500 Response]
```
- **Status**: **FAIL**
- **Confidence**: 100%

---

### Trace 3: Create Customer (Frontend UI CustomerDrawer Form Submission)
```
Submit Click
  â†“
commandBus.execute({ type: 'CreateCustomer', payload })
  â†“
CreateCustomerHandler.execute()
  â†“
DexieCustomerRepository.save(aggregate)
  â†“
Dexie rw transaction [db.customers, db.outbox_events] -> âœ… SUCCESS
  â†“
outbox_events.add(CustomerCreatedEvent) -> âœ… SUCCESS
  â†“
Local EventBus.publish(CustomerCreated)
  â†“
directoryProjection.handle(evt) -> âœ… SUCCESS
  â†“
UI Directory View update -> âœ… SUCCESS
```
- **Status**: **PASS (Local only)**
- **Confidence**: 100%
