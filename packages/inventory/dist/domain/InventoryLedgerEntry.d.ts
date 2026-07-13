import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
import { StockDimensions } from './StockDimensions';
export type InventoryMovementType = 'OPENING_BALANCE' | 'RECEIPT' | 'ISSUE' | 'TRANSFER_IN' | 'TRANSFER_OUT' | 'ADJUSTMENT_IN' | 'ADJUSTMENT_OUT' | 'RESERVATION' | 'RESERVATION_RELEASE' | 'RETURN_IN' | 'RETURN_OUT' | 'PRODUCTION_INPUT' | 'PRODUCTION_OUTPUT' | 'SCRAP' | 'EXPIRED' | 'DAMAGED' | 'COUNT_GAIN' | 'COUNT_LOSS';
export interface LedgerEntryState {
    readonly id: string;
    readonly tenantId: string;
    readonly productId: string;
    readonly dimensions: StockDimensions;
    readonly quantity: Quantity;
    readonly unitCost: Money;
    readonly runningCost: Money;
    readonly movementType: InventoryMovementType;
    readonly documentReference: string;
    readonly reason: string;
    readonly occurredAt: number;
}
export declare class InventoryLedgerEntry {
    readonly id: string;
    private _state;
    constructor(id: string, _state: LedgerEntryState);
    tenantId(): string;
    productId(): string;
    dimensions(): StockDimensions;
    quantity(): Quantity;
    unitCost(): Money;
    runningCost(): Money;
    movementType(): InventoryMovementType;
    documentReference(): string;
    reason(): string;
    occurredAt(): number;
    toSnapshot(): LedgerEntryState;
}
//# sourceMappingURL=InventoryLedgerEntry.d.ts.map