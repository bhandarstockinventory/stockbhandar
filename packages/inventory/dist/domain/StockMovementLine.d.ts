import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
import { StockDimensions } from './StockDimensions';
import { InventoryMovementType } from './InventoryLedgerEntry';
export interface MovementLineState {
    readonly productId: string;
    readonly quantity: Quantity;
    readonly unitCost: Money;
    readonly movementType: InventoryMovementType;
    readonly sourceDimensions: StockDimensions | null;
    readonly destDimensions: StockDimensions | null;
}
export declare class StockMovementLine {
    readonly id: string;
    private _state;
    constructor(id: string, _state: MovementLineState);
    productId(): string;
    quantity(): Quantity;
    unitCost(): Money;
    movementType(): InventoryMovementType;
    sourceDimensions(): StockDimensions | null;
    destDimensions(): StockDimensions | null;
    toSnapshot(): MovementLineState;
}
//# sourceMappingURL=StockMovementLine.d.ts.map