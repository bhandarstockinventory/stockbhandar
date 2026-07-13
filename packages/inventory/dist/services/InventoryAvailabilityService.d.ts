import { IInventoryAvailabilityService } from './IInventoryAvailabilityService';
import { IStockItemRepository } from '../repositories/IStockItemRepository';
import { IReservationRepository } from '../repositories/IReservationRepository';
import { Quantity } from '@app/platform';
export declare class InventoryAvailabilityService implements IInventoryAvailabilityService {
    private readonly stockItemRepo;
    private readonly reservationRepo;
    constructor(stockItemRepo: IStockItemRepository, reservationRepo: IReservationRepository);
    getPhysicalQuantity(stockItemId: string): Promise<Quantity>;
    getReservedQuantity(stockItemId: string, now: number): Promise<Quantity>;
    getAvailableQuantity(stockItemId: string, now: number): Promise<Quantity>;
    hasAvailableQuantity(stockItemId: string, quantity: Quantity, now: number): Promise<boolean>;
}
//# sourceMappingURL=InventoryAvailabilityService.d.ts.map