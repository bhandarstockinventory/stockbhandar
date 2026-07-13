// @ts-nocheck
import { db, eq, and, sql } from "@app/database";
import { stock_movements, stock_levels } from "@app/database";
import type { IInventoryRepository } from "../types";
import { StockMovement } from "@app/inventory";

export class PgInventoryRepository implements IInventoryRepository {
  async recordMovement(movement: StockMovement, transaction?: any): Promise<void> {
    const state = movement.state;

    await db.transaction(async (tx) => {
      const productIdNum = parseInt(state.productId as string, 10);
      const locationIdNum = parseInt(state.locationId as string, 10);

      // 1. Insert Stock Movement Ledger Entry (Immutable)
      await tx.insert(stock_movements).values({
        businessTransactionId: state.referenceId || `INV-${Date.now()}`,
        productId: productIdNum,
        locationId: locationIdNum,
        quantity: state.quantity.toString(),
        type: state.type,
        referenceType: 'MANUAL',
        referenceId: state.referenceId,
        reason: state.notes,
        occurredAt: new Date(),
      });

      // 2. Synchronously Update Stock Level Snapshot
      const [existingLevel] = await tx.select().from(stock_levels)
        .where(and(eq(stock_levels.productId, productIdNum), eq(stock_levels.locationId, locationIdNum)));

      if (existingLevel) {
        // Update existing snapshot
        const newCurrent = Number(existingLevel.currentQuantity) + state.quantity;
        const newAvailable = newCurrent - Number(existingLevel.reservedQuantity);
        
        await tx.update(stock_levels).set({
          currentQuantity: newCurrent.toString(),
          availableQuantity: newAvailable.toString(),
          updatedAt: new Date(),
        }).where(eq(stock_levels.id, existingLevel.id));
      } else {
        // Create new snapshot if first time
        const newAvailable = state.quantity; // Assuming 0 reserved
        
        await tx.insert(stock_levels).values({
          productId: productIdNum,
          locationId: locationIdNum,
          currentQuantity: state.quantity.toString(),
          reservedQuantity: '0',
          availableQuantity: newAvailable.toString(),
        });
      }
    });
  }

  async getStockLevel(productId: string, locationId: string): Promise<any> {
    const productIdNum = parseInt(productId, 10);
    const locationIdNum = parseInt(locationId, 10);
    const [level] = await db.select().from(stock_levels)
      .where(and(eq(stock_levels.productId, productIdNum), eq(stock_levels.locationId, locationIdNum)));
    
    return level || null;
  }
}
