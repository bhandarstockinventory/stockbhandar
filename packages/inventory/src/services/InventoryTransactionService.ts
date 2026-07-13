// @ts-nocheck
import type { IInventoryRepository } from '@app/repositories';
import { StockMovement, StockMovementState } from '../domain/StockMovement';

export class InventoryTransactionService {
  constructor(private readonly inventoryRepository: IInventoryRepository) {}

  /**
   * Generic entry point to record any inventory movement.
   * Handles saving the stock movement log and updating current stock levels within the same transaction.
   */
  async recordMovement(
    businessId: number,
    movements: StockMovementState[],
    tx: any
  ): Promise<void> {
    for (const state of movements) {
      // Reconstitute into domain model to apply invariant checks (e.g., negative stock policies)
      const movement = StockMovement.create(crypto.randomUUID(), state); 
      
      await this.inventoryRepository.recordMovement(movement, tx);
      // The PgInventoryRepository (or similar) will handle the Upsert to stock_levels table
    }
  }
}
