import { BaseProjection } from '@app/platform';
import { DomainEvent } from '@app/platform';

export interface InventoryLevel {
  productId: string;
  locationId: string;
  availableQty: number;
  reservedQty: number;
}

export class InventoryLevelsProjection extends BaseProjection {
  private levels: Map<string, InventoryLevel> = new Map();

  constructor() {
    super('InventoryLevelsProjection');
  }

  async handle(event: DomainEvent): Promise<void> {
    if (event.type === 'StockAdjusted') {
      const payload = event.payload as any;
      const [productId, locationId] = event.metadata.aggregateId.split('_');
      
      let level = this.levels.get(event.metadata.aggregateId);
      if (!level) {
        level = { productId, locationId, availableQty: 0, reservedQty: 0 };
        this.levels.set(event.metadata.aggregateId, level);
      }

      level.availableQty += payload.adjustment.amount; // assuming adjustment is a Quantity VO
    }

    if (event.type === 'StockReserved') {
      const payload = event.payload as any;
      const [productId, locationId] = event.metadata.aggregateId.split('_');
      
      let level = this.levels.get(event.metadata.aggregateId);
      if (!level) {
        level = { productId, locationId, availableQty: 0, reservedQty: 0 };
        this.levels.set(event.metadata.aggregateId, level);
      }

      level.reservedQty += payload.amount.amount;
    }
  }

  async rebuild(): Promise<void> {
    this.levels.clear();
    // Replay stock events
  }

  getLevel(productId: string, locationId: string): InventoryLevel | undefined {
    return this.levels.get(`${productId}_${locationId}`);
  }
}
