import { ValueObject } from '@app/shared';
export type StockStatus = 'AVAILABLE' | 'DAMAGED' | 'IN_TRANSIT' | 'EXPIRED';
export declare class StockDimensions extends ValueObject {
    readonly locationId: string;
    readonly batchNumber: string | null;
    readonly serialNumber: string | null;
    readonly status: StockStatus;
    readonly binCode: string | null;
    readonly expiryDate: number | null;
    readonly ownerId: string | null;
    readonly containerId: string | null;
    readonly zoneId: string | null;
    constructor(locationId: string, batchNumber?: string | null, serialNumber?: string | null, status?: StockStatus, binCode?: string | null, expiryDate?: number | null, ownerId?: string | null, containerId?: string | null, zoneId?: string | null);
    toKey(): string;
}
//# sourceMappingURL=StockDimensions.d.ts.map