export class SupplierNotFoundException extends Error {
  constructor(public readonly supplierId: string) {
    super(`Supplier with ID ${supplierId} not found.`);
    this.name = 'SupplierNotFoundException';
  }
}

export class PurchaseOrderNotFoundException extends Error {
  constructor(public readonly purchaseOrderId: string) {
    super(`Purchase order with ID ${purchaseOrderId} not found.`);
    this.name = 'PurchaseOrderNotFoundException';
  }
}

export class InvalidPurchaseOrderStateException extends Error {
  constructor(public readonly documentNumber: string, public readonly status: string, message: string) {
    super(message);
    this.name = 'InvalidPurchaseOrderStateException';
  }
}

export class GoodsReceiptAlreadyCompletedException extends Error {
  constructor(public readonly grnId: string) {
    super(`Goods receipt note ${grnId} is already completed.`);
    this.name = 'GoodsReceiptAlreadyCompletedException';
  }
}

export class DuplicateProductLineException extends Error {
  constructor(public readonly productId: string) {
    super(`Product ${productId} already exists in lines. Duplicate lines are merged automatically in PO but disallowed in GRN.`);
    this.name = 'DuplicateProductLineException';
  }
}

export class OverReceiveQuantityException extends Error {
  constructor(public readonly productId: string, public readonly received: number, public readonly limit: number) {
    super(`Cannot receive quantity ${received} for product ${productId} exceeding order limit of ${limit}.`);
    this.name = 'OverReceiveQuantityException';
  }
}

export class NegativeSupplierBalanceException extends Error {
  constructor(public readonly supplierId: string, public readonly balanceDecimal: number) {
    super(`Supplier ${supplierId} has negative payable balance: ${balanceDecimal}.`);
    this.name = 'NegativeSupplierBalanceException';
  }
}
