// @ts-nocheck
import type { IInventoryRepository, IProductRepository } from "@app/repositories";
import type { IEventBus } from "@app/events";
import { EVENTS } from "@app/events";
import { v4 as uuidv4 } from "uuid";
import { StockMovement } from "../domain/StockMovement";

interface ReceiveStockInput {
  businessId: number;
  productId: number;
  locationId: number;
  quantity: number;
  referenceType?: 'invoice' | 'receipt';
  referenceId?: string;
  reason?: string;
  userId: number;
}

export class ReceiveStock {
  constructor(
    private readonly inventoryRepo: IInventoryRepository,
    private readonly productRepo: IProductRepository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(input: ReceiveStockInput) {
    if (input.quantity <= 0) {
      throw new Error("Receive quantity must be strictly positive.");
    }

    // 1. Verify product exists
    const product = await this.productRepo.findById(input.productId, input.businessId);
    if (!product) throw new Error("Product not found");

    // 2. Generate a single Business Transaction ID for this workflow
    const businessTransactionId = `INV-RCV-${uuidv4()}`;

    // 3. Create StockMovement (Ledger entry)
    const movement = StockMovement.create(crypto.randomUUID(), {
      businessTransactionId,
      productId: input.productId,
      locationId: input.locationId,
      quantity: input.quantity,
      type: 'receive',
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      reason: input.reason || "Manual Stock Receipt",
      performedBy: input.userId,
      occurredAt: new Date()
    });

    // 4. Save to repository (transactionally handles Ledger + Snapshot)
    await this.inventoryRepo.recordMovement(movement);

    // 5. Emit Event
    await this.eventBus.publish(EVENTS.STOCK_RECEIVED, {
      productId: input.productId,
      locationId: input.locationId,
      quantityReceived: input.quantity,
      businessId: input.businessId,
      userId: input.userId,
      businessTransactionId
    });

    // Return the updated snapshot if needed, or just success
    return {
      success: true,
      businessTransactionId
    };
  }
}
