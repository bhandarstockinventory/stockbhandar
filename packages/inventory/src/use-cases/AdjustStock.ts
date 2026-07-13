// @ts-nocheck
import type { IInventoryRepository, IProductRepository } from "@app/repositories";
import type { IEventBus } from "@app/events";
import { EVENTS } from "@app/events";
import { v4 as uuidv4 } from "uuid";
import { StockMovement } from "../domain/StockMovement";

interface AdjustStockInput {
  businessId: number | string;
  productId: string;
  locationId: string;
  quantityAdjusted: number; // Positive to add, Negative to remove
  reason: string;
  userId: number | string;
}

export class AdjustStock {
  constructor(
    private readonly inventoryRepo: IInventoryRepository,
    private readonly productRepo: IProductRepository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(input: AdjustStockInput) {
    if (input.quantityAdjusted === 0) {
      throw new Error("Adjustment quantity cannot be zero.");
    }

    if (!input.reason) {
      throw new Error("Reason is required for stock adjustments.");
    }

    // 1. Verify product exists
    const product = await this.productRepo.findById(input.productId, input.businessId);
    if (!product) throw new Error("Product not found");

    // 2. Load current stock snapshot to check if negative stock is permitted
    const currentStock = await this.inventoryRepo.getStockLevel(input.productId, input.locationId);
    const available = currentStock ? Number(currentStock.availableQuantity) : 0;

    // 3. Generate a Business Transaction ID
    const businessTransactionId = `INV-ADJ-${uuidv4()}`;

    // 4. Create StockMovement (Ledger entry)
    // The StockMovement.create method will enforce inventory policies (e.g., negative stock check)
    // assuming trackInventory = true for now.
    const isTracked = product.state.isActive; // Or a specific trackInventory field
    const movement = StockMovement.create(crypto.randomUUID(), {
      businessTransactionId,
      productId: input.productId,
      locationId: input.locationId,
      quantity: input.quantityAdjusted,
      type: 'adjustment',
      referenceType: 'adjustment_doc',
      reason: input.reason,
      performedBy: input.userId,
      occurredAt: new Date()
    }, isTracked, available);

    // 5. Save transactionally
    await this.inventoryRepo.recordMovement(movement);

    // 6. Emit Event
    await this.eventBus.publish(EVENTS.STOCK_ADJUSTED, {
      productId: input.productId,
      locationId: input.locationId,
      quantityAdjusted: input.quantityAdjusted,
      businessId: input.businessId,
      userId: input.userId,
      businessTransactionId
    });

    return {
      success: true,
      businessTransactionId
    };
  }
}
