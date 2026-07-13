import { Command } from '@app/shared';
import { InventoryMovementType } from '../domain/InventoryLedgerEntry';
import { BoundedContextName } from '../domain/DocumentOrigin';
export interface PostInventoryMovementPayload {
    readonly documentId: string;
    readonly tenantId: string;
    readonly businessId: string;
    readonly documentNumber: string;
    readonly originContext: BoundedContextName;
    readonly originDocType: string;
    readonly originDocId: string;
    readonly performedBy: string;
    readonly notes?: string;
    readonly items: Array<{
        readonly productId: string;
        readonly quantity: number;
        readonly unitCost: number;
        readonly movementType: InventoryMovementType;
        readonly locationId: string;
        readonly batchNumber?: string;
    }>;
}
export declare class PostInventoryMovementCommand implements Command {
    readonly payload: PostInventoryMovementPayload;
    readonly type = "PostInventoryMovementCommand";
    readonly id: string;
    readonly timestamp: Date;
    constructor(payload: PostInventoryMovementPayload);
}
//# sourceMappingURL=PostInventoryMovementCommand.d.ts.map