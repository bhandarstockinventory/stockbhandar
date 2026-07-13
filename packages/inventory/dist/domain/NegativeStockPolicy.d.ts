import { Quantity } from '@app/platform';
export type NegativeStockDecision = 'ALLOWED' | 'BLOCKED' | 'WARNING';
export interface NegativeStockEvaluation {
    readonly decision: NegativeStockDecision;
    readonly message: string;
    readonly overrideRequired: boolean;
    readonly auditRequired: boolean;
    readonly projectedQuantity: Quantity;
}
export declare class NegativeStockPolicy {
    static evaluate(currentQty: Quantity, changeQty: Quantity, settings: {
        allowNegativeStock: boolean;
    }): NegativeStockEvaluation;
}
//# sourceMappingURL=NegativeStockPolicy.d.ts.map