import { PurchaseOrder } from './PurchaseOrder';
import { Quantity } from '@app/platform';
import { InvalidPurchaseOrderStateException, OverReceiveQuantityException } from './Exceptions';

export class ProcurementPolicies {
  public static validateReceiptAgainstPO(
    po: PurchaseOrder,
    receivedItems: Array<{ productId: string; quantity: Quantity }>
  ): void {
    if (po.status() === 'COMPLETED') {
      throw new InvalidPurchaseOrderStateException(po.documentNumber(), po.status(), `Cannot receive against Purchase Order ${po.documentNumber()} because it is completed.`);
    }
    if (po.status() === 'CANCELLED') {
      throw new InvalidPurchaseOrderStateException(po.documentNumber(), po.status(), `Cannot receive against Purchase Order ${po.documentNumber()} because it is cancelled.`);
    }
    if (po.status() === 'DRAFT') {
      throw new InvalidPurchaseOrderStateException(po.documentNumber(), po.status(), `Cannot receive against Purchase Order ${po.documentNumber()} because it is still in draft state.`);
    }

    for (const item of receivedItems) {
      if (item.quantity.amount <= 0) {
        throw new Error(`Cannot receive non-positive quantity for product ${item.productId}`);
      }

      const poLine = po.lines().find(l => l.productId() === item.productId);
      if (!poLine) {
        throw new Error(`Product ${item.productId} is not on Purchase Order ${po.documentNumber()}`);
      }

      const available = poLine.orderedQuantity().amount - poLine.receivedQuantity().amount;
      if (item.quantity.amount > available) {
        throw new OverReceiveQuantityException(item.productId, item.quantity.amount, available + poLine.receivedQuantity().amount);
      }
    }
  }
}
