import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
export type MovementType = 'RECEIPT' | 'TRANSFER_IN' | 'TRANSFER_OUT' | 'ADJUSTMENT' | 'SALE' | 'RETURN';
export interface StockMovementState {
    productId: string;
    sourceLocationId?: string;
    destinationLocationId?: string;
    quantity: Quantity;
    type: MovementType;
    referenceId?: string;
    notes?: string;
}
export declare class StockMovement implements AggregateRoot<StockMovementState> {
    id: string;
    state: StockMovementState;
    serverId?: string | undefined;
    version: number;
    isDeleted: boolean;
    createdAt: number;
    updatedAt: number;
    private events;
    constructor(id: string, state: StockMovementState, serverId?: string | undefined);
    static create(id: string, state: StockMovementState): StockMovement;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): StockMovementState;
    conflictPolicy(): ConflictPolicy;
}
//# sourceMappingURL=StockMovement.d.ts.map