import { Quantity } from '@app/platform';
export interface IInventoryAvailabilityService {
    getPhysicalQuantity(stockItemId: string): Promise<Quantity>;
    getReservedQuantity(stockItemId: string, now: number): Promise<Quantity>;
    getAvailableQuantity(stockItemId: string, now: number): Promise<Quantity>;
    hasAvailableQuantity(stockItemId: string, quantity: Quantity, now: number): Promise<boolean>;
}
//# sourceMappingURL=IInventoryAvailabilityService.d.ts.map