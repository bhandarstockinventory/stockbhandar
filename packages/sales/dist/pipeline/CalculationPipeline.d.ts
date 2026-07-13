import { Money } from '@app/platform';
import { PricingStage } from '@app/pricing';
import { TaxStage, TaxResult } from '@app/tax';
export interface CartLineItem {
    id: string;
    productId: string;
    categoryId?: string;
    quantity: number;
    baseUnitPrice: Money;
}
export interface PipelineResultItem {
    lineItemId: string;
    unitPrice: Money;
    lineTotal: Money;
    discountAmount: Money;
    taxes: TaxResult[];
    taxTotal: Money;
    finalLineTotal: Money;
}
export interface PipelineTotals {
    subtotal: Money;
    discountTotal: Money;
    taxTotal: Money;
    grandTotal: Money;
}
export interface PipelineResult {
    items: PipelineResultItem[];
    totals: PipelineTotals;
}
export declare class CalculationPipeline {
    private pricingStage;
    private taxStage;
    constructor(pricingStage: PricingStage, taxStage: TaxStage);
    evaluate(cartItems: CartLineItem[]): PipelineResult;
}
//# sourceMappingURL=CalculationPipeline.d.ts.map