import { CatalogProduct } from '../domain/CatalogProduct';
import { ProductBarcode } from '../domain/ProductBarcode';
import type { IProductRepository } from '@app/repositories';
import { IEventBus } from '@app/events';
import { EVENTS } from '@app/events';
import { v4 as uuidv4 } from "uuid";
import { Money } from '@app/shared';

interface UpdateProductInput {
  productId: string;
  businessId: number;
  details: { name?: string; sku?: string };
  barcodes?: Array<{ barcode: string; type: string; isPrimary: boolean; remove?: boolean }>;
  prices?: Array<{ priceListId: number; price: number; currency?: string; minimumQuantity?: number }>;
  userId: number;
}

export class UpdateProduct {
  constructor(
    private readonly productRepo: IProductRepository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(input: UpdateProductInput) {
    const aggregate = await this.productRepo.findById(input.productId, input.businessId);
    if (!aggregate || Number(aggregate.businessId()) !== input.businessId) throw new Error("Product not found");

    if (input.details) {
      aggregate.updateDetails(
        input.details.name || aggregate.name(),
        input.details.sku || aggregate.sku()
      );
    }

    if (input.barcodes) {
      for (const b of input.barcodes) {
        if (!b.remove) {
          aggregate.addBarcode(
            new ProductBarcode(b.barcode, b.type as any, b.isPrimary)
          );
        }
      }
    }

    await this.productRepo.save(aggregate);
    const savedState = aggregate.toSnapshot();

    const businessTransactionId = `PROD-UPD-${uuidv4()}`;

    await this.eventBus.publish(EVENTS.PRODUCT_UPDATED, {
      productId: aggregate.id,
      businessId: Number(savedState.businessId),
      userId: input.userId,
      businessTransactionId
    });

    return {
      id: aggregate.id,
      businessId: Number(savedState.businessId),
      name: savedState.name,
      sku: savedState.sku,
      isActive: savedState.isActive,
      barcodes: savedState.barcodes
    };
  }
}
