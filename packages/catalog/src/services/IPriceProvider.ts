import { PriceEntry } from '../domain/PriceEntry';

export interface IPriceProvider {
  findActivePrices(
    tenantId: string,
    priceListId: string,
    productId: string,
    variantId: string | null,
    atTimestamp: number
  ): Promise<PriceEntry[]>;
}
