import { BaseProjection } from '@app/platform';
import { DomainEvent } from '@app/platform';
export interface InventoryLevel {
    productId: string;
    locationId: string;
    availableQty: number;
    reservedQty: number;
}
export declare class InventoryLevelsProjection extends BaseProjection {
    private levels;
    constructor();
    handle(event: DomainEvent): Promise<void>;
    rebuild(): Promise<void>;
    getLevel(productId: string, locationId: string): InventoryLevel | undefined;
}
//# sourceMappingURL=InventoryLevelsProjection.d.ts.map