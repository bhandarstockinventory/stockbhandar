import { IRepository } from '@app/platform';
import { StockItem } from '../domain/StockItem';
import { StockDimensions } from '../domain/StockDimensions';
export interface IStockItemRepository extends IRepository<StockItem> {
    findByProductAndDimensions(productId: string, dimensions: StockDimensions): Promise<StockItem | null>;
    findByProduct(productId: string): Promise<StockItem[]>;
    findByLocation(locationId: string): Promise<StockItem[]>;
}
//# sourceMappingURL=IStockItemRepository.d.ts.map