import { ICatalogRepository } from './ICatalogRepository';
import { CatalogProduct } from '../domain/CatalogProduct';
import { Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryCatalogRepository implements ICatalogRepository {
    private readonly eventStore?;
    private readonly outbox?;
    private readonly products;
    constructor(eventStore?: any | undefined, outbox?: any | undefined);
    save(aggregate: CatalogProduct, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<CatalogProduct | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findByBarcode(barcode: string, tenantId: string): Promise<CatalogProduct | null>;
    findBySku(sku: string, tenantId: string): Promise<CatalogProduct | null>;
    findMatching(specification: Specification<CatalogProduct>, sort?: SortExpression[], page?: PageRequest): Promise<CatalogProduct[]>;
    stream(specification: Specification<CatalogProduct>, sort?: SortExpression[]): AsyncIterable<CatalogProduct>;
    count(specification: Specification<CatalogProduct>): Promise<number>;
}
