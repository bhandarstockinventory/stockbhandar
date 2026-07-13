import { StockItem } from '../domain/StockItem';
import { Quantity } from '@app/platform';
import { NegativeStockPolicy } from '../domain/NegativeStockPolicy';

export class InventoryPostingValidator {
  public static validatePosting(
    stockItem: StockItem,
    quantity: Quantity,
    direction: 'IN' | 'OUT',
    settings: { allowNegativeStock: boolean }
  ): void {
    const signedQuantity = direction === 'IN' ? quantity : new Quantity(-quantity.amount, quantity.unit, quantity.precision);
    const evaluation = NegativeStockPolicy.evaluate(
      stockItem.quantity(),
      signedQuantity,
      settings
    );
    if (evaluation.decision === 'BLOCKED') {
      throw new Error(evaluation.message);
    }
  }
}
