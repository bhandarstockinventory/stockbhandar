import { IStockItemRepository } from './IStockItemRepository';
import { StockItem } from '../domain/StockItem';
import { StockDimensions } from '../domain/StockDimensions';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryStockItemRepository implements IStockItemRepository {
    private readonly eventStore?;
    private readonly outbox?;
    private readonly items;
    constructor(eventStore?: any | undefined, outbox?: any | undefined);
    save(aggregate: StockItem, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<StockItem | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findByProductAndDimensions(productId: string, dimensions: StockDimensions): Promise<StockItem | null>;
    findByProduct(productId: string): Promise<StockItem[]>;
    findByLocation(locationId: string): Promise<StockItem[]>;
    findMatching(specification: Specification<StockItem>, sort?: SortExpression[], page?: PageRequest): Promise<StockItem[]>;
    stream(specification: Specification<StockItem>, sort?: SortExpression[]): AsyncIterable<StockItem>;
    count(specification: Specification<StockItem>): Promise<number>;
}
//# sourceMappingURL=InMemoryStockItemRepository.d.ts.map