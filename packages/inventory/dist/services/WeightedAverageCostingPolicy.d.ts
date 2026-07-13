import { ICostingPolicy } from './ICostingPolicy';
import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
export declare class WeightedAverageCostingPolicy implements ICostingPolicy {
    calculateRunningCost(currentQty: Quantity, currentWac: Money, receivedQty: Quantity, receivedUnitCost: Money): Money;
}
//# sourceMappingURL=WeightedAverageCostingPolicy.d.ts.map