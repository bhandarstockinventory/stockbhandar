# Retail OS V2 Query Matrix

This document defines every query handler, input parameters, returned schema, target projections, and security access boundaries.

---

## 1. Catalog & Inventory Queries

### A. GetProductDetails
* **Query Name**: `GetProductDetails`
* **Input Parameters**:
  - `productId` (UUID)
  - `tenantId` (UUID)
* **Return Schema**: Product Details DTO including active SKU, prices, HSN code, tax rates, and calculated stock level.
* **Target Projection**: Product Projection & Stock Level Projection.
* **Required Permission**: `catalog:products_read`

### B. SearchProducts
* **Query Name**: `SearchProducts`
* **Input Parameters**:
  - `query` (String): Search keyword (SKU, name, barcode match).
  - `tenantId` (UUID)
  - `locationId` (UUID): Source warehouse/store scoping filter.
  - `limit` (Integer): Pagination limit (max 500).
  - `offset` (Integer)
* **Return Schema**: Paginated list of Product Summaries.
* **Target Projection**: Search Index Materialized View.
* **Required Permission**: `catalog:products_read`

### C. ListLowStockAlerts
* **Query Name**: `ListLowStockAlerts`
* **Input Parameters**:
  - `tenantId` (UUID)
  - `locationId` (UUID, Optional)
* **Return Schema**: Array of objects: `{ productId, name, sku, currentStock, reorderLevel }`.
* **Target Projection**: Stock Level Materialized View.
* **Required Permission**: `inventory:stock_read`

---

## 2. Sales & POS Queries

### A. GetActiveSession
* **Query Name**: `GetActiveSession`
* **Input Parameters**:
  - `cashierId` (UUID)
  - `tenantId` (UUID)
* **Return Schema**: Session active DTO or `null`.
* **Target Projection**: POS Session table.
* **Required Permission**: `pos:cashier`

### B. ListSalesHistory
* **Query Name**: `ListSalesHistory`
* **Input Parameters**:
  - `tenantId` (UUID)
  - `sessionId` (UUID, Optional)
  - `limit` (Integer)
  - `offset` (Integer)
* **Return Schema**: Paginated list of completed sale receipts.
* **Target Projection**: Sales Projection.
* **Required Permission**: `pos:sales_read`

---

## 3. Financial & Dashboard Queries

### A. GetDailySalesSummary
* **Query Name**: `GetDailySalesSummary`
* **Input Parameters**:
  - `tenantId` (UUID)
  - `storeId` (UUID, Optional)
  - `date` (BIGINT): Target epoch date.
* **Return Schema**:
  ```typescript
  interface DailySalesSummaryDTO {
    totalRevenue: number;
    totalProfit: number;
    totalExpenses: number;
    transactionCount: number;
    paymentMethodsBreakdown: { method: string; total: number }[];
  }
  ```
* **Target Projection**: Dashboard Projection.
* **Required Permission**: `finance:reports_read`

### B. GetTopSellingProducts
* **Query Name**: `GetTopSellingProducts`
* **Input Parameters**:
  - `tenantId` (UUID)
  - `limit` (Integer)
* **Return Schema**: Array of `{ productId, name, totalQuantitySold, totalRevenue }`.
* **Target Projection**: Sales items analytics denormalized view.
* **Required Permission**: `finance:reports_read`

---

## 4. CRM Queries

### A. GetCustomerLedger
* **Query Name**: `GetCustomerLedger`
* **Input Parameters**:
  - `customerId` (UUID)
  - `tenantId` (UUID)
* **Return Schema**: Customer profile detailing `creditLimit`, `totalDue`, and array of chronological debit/credit ledger lines.
* **Target Projection**: Khata Credit Ledger.
* **Required Permission**: `crm:customers_read`
