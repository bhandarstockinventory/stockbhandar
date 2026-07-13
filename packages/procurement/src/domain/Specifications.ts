import { Specification } from '@app/platform';
import { PurchaseOrder } from './PurchaseOrder';
import { Supplier } from './Supplier';
import { GoodsReceiptNote } from './GoodsReceiptNote';
import { SupplierAccountingEntry } from './SupplierAccountingEntry';

export class SupplierIdSpecification extends Specification<any> {
  constructor(public readonly supplierId: string) {
    super();
  }
  toExpression() {
    return { field: 'supplierId', operator: 'EQ' as const, value: this.supplierId };
  }
}

export class TenantIdSpecification extends Specification<any> {
  constructor(public readonly tenantId: string) {
    super();
  }
  toExpression() {
    return { field: 'tenantId', operator: 'EQ' as const, value: this.tenantId };
  }
}

export class DocumentNumberSpecification extends Specification<any> {
  constructor(public readonly documentNumber: string) {
    super();
  }
  toExpression() {
    return { field: 'documentNumber', operator: 'EQ' as const, value: this.documentNumber };
  }
}

export class PurchaseOrderStatusSpecification extends Specification<PurchaseOrder> {
  constructor(public readonly status: string | string[]) {
    super();
  }
  toExpression() {
    if (Array.isArray(this.status)) {
      return { field: 'status', operator: 'IN' as const, value: this.status };
    }
    return { field: 'status', operator: 'EQ' as const, value: this.status };
  }
}
