import { IRepository } from '@app/platform';
import { PriceEntry } from '../domain/PriceEntry';

export interface IPriceEntryRepository extends IRepository<PriceEntry> {
  findActivePrices(
    tenantId: string,
    priceListId: string,
    productId: string,
    variantId: string | null,
    atTimestamp: number
  ): Promise<PriceEntry[]>;
}
