# Retail OS V2 Command Matrix

This document defines every write mutation command in the system, its payload requirements, Zod schemas, target aggregates, events emitted, and access permissions.

---

## 1. Catalog Commands

### A. CreateProduct
* **Command Name**: `CreateProduct`
* **Target Aggregate**: `Product`
* **Zod Validation Schema**:
  ```typescript
  import { z } from 'zod';
  export const CreateProductSchema = z.object({
    id: z.string().uuid(),
    sku: z.string().min(3).max(50),
    name: z.string().min(1).max(255),
    retailPrice: z.number().positive(),
    costPrice: z.number().nonnegative(),
    taxProfileId: z.string().uuid(),
    hsnCode: z.string().regex(/^\d{4,8}$/),
    trackInventory: z.boolean().default(true),
    reorderLevel: z.number().nonnegative().default(0),
    barcodes: z.array(z.string()).default([])
  });
  ```
* **Events Emitted**: `ProductCreated`
* **Permissions Required**: `catalog:products_write`

### B. AdjustProductPricing
* **Command Name**: `AdjustProductPricing`
* **Target Aggregate**: `Product`
* **Zod Validation Schema**:
  ```typescript
  export const AdjustProductPricingSchema = z.object({
    productId: z.string().uuid(),
    newRetailPrice: z.number().positive(),
    newCostPrice: z.number().nonnegative()
  });
  ```
* **Events Emitted**: `ProductPriceAdjusted`
* **Permissions Required**: `catalog:products_write`

---

## 2. Inventory Commands

### A. ReceiveStock
* **Command Name**: `ReceiveStock`
* **Target Aggregate**: `Product` / `StockMove`
* **Zod Validation Schema**:
  ```typescript
  export const ReceiveStockSchema = z.object({
    productId: z.string().uuid(),
    destinationLocationId: z.string().uuid(),
    quantity: z.number().positive(),
    costUnitPrice: z.number().positive(),
    supplierId: z.string().uuid()
  });
  ```
* **Events Emitted**: `StockReceived`
* **Permissions Required**: `inventory:stock_adjust`

### B. RecordStockAdjustment
* **Command Name**: `RecordStockAdjustment`
* **Target Aggregate**: `Product` / `StockMove`
* **Zod Validation Schema**:
  ```typescript
  export const RecordStockAdjustmentSchema = z.object({
    productId: z.string().uuid(),
    locationId: z.string().uuid(),
    quantityChange: z.number(), // Positive for add, negative for deduction
    reason: z.enum(['AUDIT_ADJUSTMENT', 'DAMAGE_LOSS', 'THEFT', 'EXPIRED'])
  });
  ```
* **Events Emitted**: `StockAdjusted`
* **Permissions Required**: `inventory:stock_adjust`

---

## 3. Sales & POS Commands

### A. OpenPOSSession
* **Command Name**: `OpenPOSSession`
* **Target Aggregate**: `POSSession`
* **Zod Validation Schema**:
  ```typescript
  export const OpenPOSSessionSchema = z.object({
    id: z.string().uuid(),
    storeId: z.string().uuid(),
    cashierId: z.string().uuid(),
    openingCash: z.number().nonnegative()
  });
  ```
* **Events Emitted**: `POSSessionOpened`
* **Permissions Required**: `pos:session_write`

### B. ProcessCheckout
* **Command Name**: `ProcessCheckout`
* **Target Aggregate**: `Sale`
* **Zod Validation Schema**:
  ```typescript
  export const ProcessCheckoutSchema = z.object({
    id: z.string().uuid(),
    sessionId: z.string().uuid(),
    customerId: z.string().uuid().nullable(),
    items: z.array(z.object({
      productId: z.string().uuid(),
      quantity: z.number().positive(),
      unitPrice: z.number().positive(),
      discountAmount: z.number().nonnegative().default(0)
    })).min(1),
    payments: z.array(z.object({
      id: z.string().uuid(),
      method: z.enum(['CASH', 'CARD', 'UPI', 'CUSTOMER_ACCOUNT']),
      amount: z.number().positive()
    })).min(1)
  });
  ```
* **Events Emitted**: `SaleCompleted`
* **Permissions Required**: `pos:sale_create`

### C. ClosePOSSession
* **Command Name**: `ClosePOSSession`
* **Target Aggregate**: `POSSession`
* **Zod Validation Schema**:
  ```typescript
  export const ClosePOSSessionSchema = z.object({
    sessionId: z.string().uuid(),
    closingCash: z.number().nonnegative()
  });
  ```
* **Events Emitted**: `POSSessionClosed`
* **Permissions Required**: `pos:session_write`

---

## 4. CRM & Customer Commands

### A. RegisterCustomer
* **Command Name**: `RegisterCustomer`
* **Target Aggregate**: `Customer`
* **Zod Validation Schema**:
  ```typescript
  export const RegisterCustomerSchema = z.object({
    id: z.string().uuid(),
    name: z.string().min(1).max(150),
    phone: z.string().regex(/^\+?[1-9]\d{1,14}$/), // E.164 phone format
    creditLimit: z.number().nonnegative().default(0)
  });
  ```
* **Events Emitted**: `CustomerRegistered`
* **Permissions Required**: `crm:customers_write`

### B. PostCustomerCreditPayment
* **Command Name**: `PostCustomerCreditPayment`
* **Target Aggregate**: `Customer`
* **Zod Validation Schema**:
  ```typescript
  export const PostCustomerCreditPaymentSchema = z.object({
    id: z.string().uuid(),
    customerId: z.string().uuid(),
    amount: z.number().positive(),
    paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'UPI'])
  });
  ```
* **Events Emitted**: `KhataPaymentReceived`
* **Permissions Required**: `crm:customers_write`
