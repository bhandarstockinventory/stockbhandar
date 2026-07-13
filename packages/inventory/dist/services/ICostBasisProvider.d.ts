import { StockDimensions } from '../domain/StockDimensions';
import { Money } from '@app/shared';
export interface ICostBasisProvider {
    getCurrentCost(productId: string, dimensions: StockDimensions): Promise<Money>;
}
//# sourceMappingURL=ICostBasisProvider.d.ts.map