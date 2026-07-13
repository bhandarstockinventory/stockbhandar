import { IPriceProvider } from './IPriceProvider';
import { Money } from '@app/shared';

export class PricingEngine {
  constructor(private readonly priceProvider: IPriceProvider) {}

  public async calculatePrice(
    tenantId: string,
    priceListId: string,
    productId: string,
    variantId: string | null,
    quantity: number,
    atTimestamp: number,
    fallbackPrice: Money
  ): Promise<Money> {
    const activeEntries = await this.priceProvider.findActivePrices(
      tenantId,
      priceListId,
      productId,
      variantId,
      atTimestamp
    );

    const eligibleEntries = activeEntries
      .filter(e => quantity >= e.minimumQuantity())
      .sort((a, b) => b.minimumQuantity() - a.minimumQuantity()); // Highest minimum quantity tier wins

    if (eligibleEntries.length > 0) {
      return eligibleEntries[0].price();
    }

    return fallbackPrice;
  }
}
