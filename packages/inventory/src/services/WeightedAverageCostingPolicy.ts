import { ICostingPolicy } from './ICostingPolicy';
import { Quantity } from '@app/platform';
import { Money } from '@app/shared';

export class WeightedAverageCostingPolicy implements ICostingPolicy {
  public calculateRunningCost(
    currentQty: Quantity,
    currentWac: Money,
    receivedQty: Quantity,
    receivedUnitCost: Money
  ): Money {
    const currentTotal = currentQty.amount * currentWac.amount;
    const rcvTotal = receivedQty.amount * receivedUnitCost.amount;
    const nextTotalQty = currentQty.amount + receivedQty.amount;

    if (nextTotalQty <= 0) return receivedUnitCost;
    if (currentWac.currency !== receivedUnitCost.currency) {
      throw new Error('Currency mismatch in costing calculation.');
    }

    const nextAmount = Math.round((currentTotal + rcvTotal) / nextTotalQty);
    return new Money(nextAmount, currentWac.currency);
  }
}
