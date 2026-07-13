# Retail OS V2 Event Matrix

This document defines the schemas, publishers, and consumer reactions for all domain and integration events in the system.

---

## 1. Domain Event Schema Core
All events must implement a base envelope layout:
```typescript
interface DomainEvent<T = any> {
  id: string;             // Unique event ID (UUID v4)
  type: string;           // E.g. 'SaleCompleted'
  aggregateId: string;    // ID of the target aggregate
  aggregateType: string;  // E.g. 'Sale'
  context: string;        // Bounded context, e.g. 'Sales'
  payload: T;             // Event-specific data
  timestamp: number;      // Event creation epoch millisecond
  version: number;        // Aggregate version number
}
```

---

## 2. Event Definitions Table

| Event Type | Publisher Context | Triggering Action | Consumer Reactions |
| :--- | :--- | :--- | :--- |
| **`ProductCreated`** | Catalog | New product created in catalog. | * Projections: Add to search index materialized view. |
| **`ProductPriceAdjusted`**| Catalog | Product base cost or retail price updated. | * Projections: Update active POS cache projections. |
| **`StockReceived`** | Inventory | Goods received at location (GRN/Purchase). | * Projections: Update calculated stock metrics. |
| **`StockAdjusted`** | Inventory | Physical stock adjustment submitted. | * Notifications: Trigger supervisor SMS/email if discrepancy is high. |
| **`StockMoved`** | Inventory | Stock transferred between godowns/stores. | * Projections: Deduct source store count, increment destination store count. |
| **`SaleCompleted`** | Sales | POS Checkout completed & payment verified. | * Inventory: Deduct stock from store location. <br/>* CRM: Increase customer debt if credit sale. <br/>* CRM: Add customer loyalty points. <br/>* Projections: Update daily sales, profit metrics. |
| **`SaleReturned`** | Sales | Customer returned items. | * Inventory: Return stock to active store location. <br/>* CRM: Decrease customer debt / issue credit note. <br/>* Projections: Reverse sales metrics. |
| **`POSSessionOpened`** | Sales | Register shift started. | * Projections: Update shift tracking metrics. |
| **`POSSessionClosed`** | Sales | Register shift closed. | * Projections: Trigger cashier drawer cash audit checks. |
| **`CustomerRegistered`** | CRM | Customer added to database. | * Projections: Instantiate customer ledger account. |
| **`KhataDebtIncreased`** | CRM | Credit sale recorded. | * Projections: Increase customer denormalized due balance. |
| **`KhataPaymentReceived`**| CRM | Customer paid credit outstanding. | * Projections: Decrease customer due balance, write to Day Book ledger. |
| **`ExpenseRecorded`** | Finance | Shop costs logged. | * Projections: Update live P&L dashboard metrics. |
| **`TenantProvisioned`** | Platform | SaaS tenant created. | * Platform: Setup default Free plan structures and locations. |
| **`TenantSuspended`** | Platform | Subscription payment lapsed. | * Platform: Inject feature flag overrides disabling write endpoints. |

---

## 3. Asynchronous Event Routing Mechanics
* **Within a Bounded Context**: Handlers can subscribe synchronously using local event emitters inside the Command execution block *only if* the operation is part of the same database transaction.
* **Across Bounded Contexts**: Event processing is offloaded to the Outbox processor. The processor reads committed events from the outbox table and writes them to **BullMQ** (backed by Redis). 
* **Worker Pools**: Consumers run inside a dedicated background worker process (`services/workers`) to prevent event-handling processing overhead from slowing down Fastify API routes.
