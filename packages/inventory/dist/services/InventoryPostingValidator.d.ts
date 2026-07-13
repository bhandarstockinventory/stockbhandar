import { StockItem } from '../domain/StockItem';
import { Quantity } from '@app/platform';
export declare class InventoryPostingValidator {
    static validatePosting(stockItem: StockItem, quantity: Quantity, direction: 'IN' | 'OUT', settings: {
        allowNegativeStock: boolean;
    }): void;
}
//# sourceMappingURL=InventoryPostingValidator.d.ts.map