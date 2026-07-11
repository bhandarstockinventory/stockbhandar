# 04. Coupling Analysis

This document evaluates the existing monolithic structure to highlight modules with dangerous levels of coupling that must be prioritized for extraction.

## 1. Analysis Matrix

| Module | Incoming Deps | Outgoing Deps | Stability | Coupling Score (1-10) | Migration Difficulty |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **backend/models/sale.model.js** | 5 | 8 (DB tables) | Low | 9 | High |
| **mobile/src/services/syncService.js** | 8 | 12 | Low | 10 | Extreme |
| **mobile/src/features/pos/hooks/useCart.js** | 2 | 4 | Medium | 7 | Medium |
| **backend/models/inventory.model.js** | 4 | 5 (DB tables) | Medium | 6 | Medium |
| **mobile/src/db/saleQueries.js** | 6 | 3 | High | 5 | Low |

## 2. High-Risk Coupling Details

### A. The God File: `syncService.js`
- **Incoming Dependencies:** Called by almost every mutating hook in the frontend (e.g., after `createSale`, `createProduct`, `updateCustomer`).
- **Outgoing Dependencies:** Touches `axios` (network), `expo-sqlite` (local DB), Zustand stores (UI state triggers), and async local storage.
- **Why it's dangerous:** If the network signature changes, the local database logic breaks. It mixes Application, Infrastructure, and Presentation concerns.
- **Migration Strategy:** Must be split into `@app/sync` (Queue Manager) and `@app/repositories` (SyncQueueRepository).

### B. Cross-Domain Bleed: `sale.model.js`
- **Current State:** The `createSale` function in the backend writes to `sales`, `sale_items`, `customers` (for total_due), `products` (for stock), and `inventory_logs`.
- **Why it's dangerous:** A change to how inventory is logged breaks the sales checkout flow.
- **Migration Strategy:** The `SaleService` should only write to `sales` and `sale_items`, and then publish a `SaleCompleted` event. BullMQ workers listening for this event will orchestrate the inventory and customer updates asynchronously.

### C. UI Tight Coupling: `BillingScreen.js`
- **Current State:** The UI component directly triggers database calls and orchestrates the offline queue.
- **Why it's dangerous:** Impossible to test checkout logic without mounting a React component and a SQLite provider.
- **Migration Strategy:** Extract all business logic into an Application Service (e.g., `CheckoutService`) that the UI hook simply calls.
