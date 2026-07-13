import { Quantity } from '@app/platform';

export type NegativeStockDecision = 'ALLOWED' | 'BLOCKED' | 'WARNING';

export interface NegativeStockEvaluation {
  readonly decision: NegativeStockDecision;
  readonly message: string;
  readonly overrideRequired: boolean;
  readonly auditRequired: boolean;
  readonly projectedQuantity: Quantity;
}

export class NegativeStockPolicy {
  public static evaluate(
    currentQty: Quantity,
    changeQty: Quantity,
    settings: { allowNegativeStock: boolean }
  ): NegativeStockEvaluation {
    const projectedQuantity = currentQty.add(changeQty);
    const projectedAmount = projectedQuantity.amount;

    if (projectedAmount >= 0) {
      return {
        decision: 'ALLOWED',
        message: 'Stock level is sufficient.',
        overrideRequired: false,
        auditRequired: false,
        projectedQuantity
      };
    }

    if (settings.allowNegativeStock) {
      return {
        decision: 'WARNING',
        message: 'Stock level will go negative. Proceeding with warning.',
        overrideRequired: false,
        auditRequired: true,
        projectedQuantity
      };
    }

    return {
      decision: 'BLOCKED',
      message: 'Insufficient stock. Transaction blocked.',
      overrideRequired: true,
      auditRequired: false,
      projectedQuantity
    };
  }
}
