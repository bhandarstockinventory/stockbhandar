# Retail OS V2 Projection Matrix

This document defines the denormalized read models (projections) in the system, the specific events they subscribe to, their update logic, and target database tables.

---

## 1. Dashboard Projection
Provides high-level metrics for the store owner. No tables or lists are displayed on the dashboard home, only cards.

* **Target Table (Postgres/SQLite)**: `dashboard_metrics`
* **Fields**:
  - `tenant_id` (UUID, PK)
  - `store_id` (UUID, PK)
  - `date` (BIGINT, PK): Epoch date.
  - `today_sales` (DECIMAL): Daily net revenue.
  - `today_profit` (DECIMAL): Daily net profit.
  - `low_stock_count` (INTEGER): Count of items under reorder levels.
  - `top_products` (JSON): Serialized array of top 5 selling items.
* **Subscribed Events**:
  - `SaleCompleted`: Recalculates `today_sales` and `today_profit` (Revenue - locked Cost Price). Recalculates `top_products`.
  - `SaleReturned`: Deducts from `today_sales` and `today_profit`.
  - `ExpenseRecorded`: Subtracts expense amount from `today_profit`.
  - `StockAdjusted` / `StockMoved`: Recalculates `low_stock_count`.

---

## 2. Customer Khata Credit Projection
Maintains denormalized client ledger balances and credit risk limits.

* **Target Table**: `customers` (specifically `total_due` column) & `customer_ledger`
* **Subscribed Events**:
  - `SaleCompleted`: If payment method includes `CUSTOMER_ACCOUNT`, inserts a ledger entry of type `DEBIT` and increments `total_due` on the customer profile.
  - `SaleReturned`: If reversing a credit sale, inserts a ledger entry of type `CREDIT` and decrements `total_due`.
  - `KhataPaymentReceived`: Inserts a ledger entry of type `CREDIT` and decrements `total_due` by the payment amount.

---

## 3. Stock Level Projection
Calculates real-time item availability. While stock moves are event-sourced, querying the sum of moves on large databases is slow. This projection maintains denormalized current counts.

* **Target Table**: `product_stock_levels`
* **Fields**:
  - `tenant_id` (UUID, PK)
  - `product_id` (UUID, PK)
  - `location_id` (UUID, PK)
  - `quantity_on_hand` (DECIMAL(12,4))
* **Subscribed Events**:
  - `StockReceived`: Increments `quantity_on_hand` for destination location.
  - `StockAdjusted`: Updates `quantity_on_hand` based on delta adjustments.
  - `StockMoved`: Decrements source location, increments destination location.
  - `SaleCompleted`: Decrements `quantity_on_hand` at store location.
  - `SaleReturned`: Increments `quantity_on_hand` at store location.

---

## 4. Product Search Index Projection
Powers fast autocomplete and scan matching.

* **Target Table**: `product_search_index` (Postgres FTS and SQLite FTS5 extension virtual table)
* **Subscribed Events**:
  - `ProductCreated`: Inserts product details, variants, SKU, barcodes, and name into search index.
  - `ProductDetailsUpdated`: Updates search matching records.
  - `ProductArchived`: Removes/flags matching records from active index.
