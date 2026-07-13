import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
export interface ICostingPolicy {
    calculateRunningCost(currentQty: Quantity, currentWac: Money, receivedQty: Quantity, receivedUnitCost: Money): Money;
}
//# sourceMappingURL=ICostingPolicy.d.ts.map