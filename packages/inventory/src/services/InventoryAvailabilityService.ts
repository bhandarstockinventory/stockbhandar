import { IInventoryAvailabilityService } from './IInventoryAvailabilityService';
import { IStockItemRepository } from '../repositories/IStockItemRepository';
import { IReservationRepository } from '../repositories/IReservationRepository';
import { Quantity } from '@app/platform';

export class InventoryAvailabilityService implements IInventoryAvailabilityService {
  constructor(
    private readonly stockItemRepo: IStockItemRepository,
    private readonly reservationRepo: IReservationRepository
  ) {}

  public async getPhysicalQuantity(stockItemId: string): Promise<Quantity> {
    const stockItem = await this.stockItemRepo.findById(stockItemId);
    if (!stockItem) return new Quantity(0, 'pcs', 0);
    return stockItem.quantity();
  }

  public async getReservedQuantity(stockItemId: string, now: number): Promise<Quantity> {
    return this.reservationRepo.getReservedQuantity(stockItemId, now);
  }

  public async getAvailableQuantity(stockItemId: string, now: number): Promise<Quantity> {
    const physical = await this.getPhysicalQuantity(stockItemId);
    const reserved = await this.getReservedQuantity(stockItemId, now);
    return physical.subtract(reserved);
  }

  public async hasAvailableQuantity(stockItemId: string, quantity: Quantity, now: number): Promise<boolean> {
    const available = await this.getAvailableQuantity(stockItemId, now);
    return available.amount >= quantity.amount;
  }
}
