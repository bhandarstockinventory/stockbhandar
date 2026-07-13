// @ts-nocheck
import { Money } from '@app/platform';
import { PricingStage } from '@app/pricing';
import { TaxStage, TaxResult } from '@app/tax';

export interface CartLineItem {
  id: string;
  productId: string;
  categoryId?: string;
  quantity: number;
  baseUnitPrice: Money; // Catalog price
}

export interface PipelineResultItem {
  lineItemId: string;
  unitPrice: Money; // After pricing rules
  lineTotal: Money; // quantity * unitPrice
  discountAmount: Money;
  taxes: TaxResult[];
  taxTotal: Money;
  finalLineTotal: Money; // lineTotal - discount + exclusive taxes
}

export interface PipelineTotals {
  subtotal: Money; // Sum of lineTotal
  discountTotal: Money;
  taxTotal: Money;
  grandTotal: Money; // subtotal - discountTotal + exclusiveTaxTotal
}

export interface PipelineResult {
  items: PipelineResultItem[];
  totals: PipelineTotals;
}

export class CalculationPipeline {
  constructor(
    private pricingStage: PricingStage,
    private taxStage: TaxStage
  ) {}

  evaluate(cartItems: CartLineItem[]): PipelineResult {
    const results: PipelineResultItem[] = [];
    
    let subtotalDecimal = 0;
    let taxTotalDecimal = 0;
    let discountTotalDecimal = 0;
    
    const currency = cartItems.length > 0 ? cartItems[0].baseUnitPrice.currency : 'INR';
    const precision = cartItems.length > 0 ? cartItems[0].baseUnitPrice.precision : 2;

    for (const item of cartItems) {
      // 1. Pricing Stage
      const evaluatedPrice = this.pricingStage.calculatePrice({
        productId: item.productId,
        categoryId: item.categoryId,
        quantity: item.quantity,
        basePrice: item.baseUnitPrice
      });
      // the evaluatedPrice is for the whole quantity based on PricingStage implementation
      
      const baseLineTotal = item.baseUnitPrice.multiply(item.quantity).toDecimal();
      const actualLineTotal = evaluatedPrice.toDecimal();
      const discount = Math.max(0, baseLineTotal - actualLineTotal);

      // 2. Tax Stage
      const taxes = this.taxStage.calculateTaxes({
        productId: item.productId,
        categoryId: item.categoryId,
        taxableAmount: evaluatedPrice // Amount after discount
      });

      let itemTaxTotal = 0;
      let exclusiveTaxTotal = 0;
      
      taxes.forEach(t => {
        itemTaxTotal += t.taxAmount.toDecimal();
        if (!t.isInclusive) {
          exclusiveTaxTotal += t.taxAmount.toDecimal();
        }
      });

      const finalTotal = actualLineTotal + exclusiveTaxTotal;

      results.push({
        lineItemId: item.id,
        unitPrice: Money.fromDecimal(actualLineTotal / item.quantity, currency, precision),
        lineTotal: Money.fromDecimal(baseLineTotal, currency, precision),
        discountAmount: Money.fromDecimal(discount, currency, precision),
        taxes,
        taxTotal: Money.fromDecimal(itemTaxTotal, currency, precision),
        finalLineTotal: Money.fromDecimal(finalTotal, currency, precision)
      });

      subtotalDecimal += baseLineTotal;
      discountTotalDecimal += discount;
      taxTotalDecimal += itemTaxTotal;
    }

    // 4. Totals Stage (includes rounding logic if needed in future)
    const grandTotalDecimal = subtotalDecimal - discountTotalDecimal + taxTotalDecimal; 
    // Wait, taxTotalDecimal includes inclusive taxes?
    // Grand total should only add EXCLUSIVE taxes to the price. 
    // Wait, if subtotal is 100, and inclusive tax is 5, grand total is 100.
    // So grandTotalDecimal = (actualLineTotal) + exclusiveTaxTotal across items.
    
    const grandTotal = results.reduce((acc, item) => acc + item.finalLineTotal.toDecimal(), 0);

    return {
      items: results,
      totals: {
        subtotal: Money.fromDecimal(subtotalDecimal, currency, precision),
        discountTotal: Money.fromDecimal(discountTotalDecimal, currency, precision),
        taxTotal: Money.fromDecimal(taxTotalDecimal, currency, precision),
        grandTotal: Money.fromDecimal(grandTotal, currency, precision)
      }
    };
  }
}
