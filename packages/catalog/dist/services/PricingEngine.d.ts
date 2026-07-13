import { IPriceProvider } from './IPriceProvider';
import { Money } from '@app/shared';
export declare class PricingEngine {
    private readonly priceProvider;
    constructor(priceProvider: IPriceProvider);
    calculatePrice(tenantId: string, priceListId: string, productId: string, variantId: string | null, quantity: number, atTimestamp: number, fallbackPrice: Money): Promise<Money>;
}
