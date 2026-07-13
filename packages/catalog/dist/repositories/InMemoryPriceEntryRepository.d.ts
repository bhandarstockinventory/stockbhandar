import { IPriceEntryRepository } from './IPriceEntryRepository';
import { PriceEntry } from '../domain/PriceEntry';
import { IPriceProvider } from '../services/IPriceProvider';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryPriceEntryRepository implements IPriceEntryRepository, IPriceProvider {
    private readonly eventStore?;
    private readonly outbox?;
    private readonly entries;
    constructor(eventStore?: any | undefined, outbox?: any | undefined);
    save(aggregate: PriceEntry, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<PriceEntry | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findActivePrices(tenantId: string, priceListId: string, productId: string, variantId: string | null, atTimestamp: number): Promise<PriceEntry[]>;
    findMatching(specification: Specification<PriceEntry>, sort?: SortExpression[], page?: PageRequest): Promise<PriceEntry[]>;
    stream(specification: Specification<PriceEntry>, sort?: SortExpression[]): AsyncIterable<PriceEntry>;
    count(specification: Specification<PriceEntry>): Promise<number>;
}
