import { CatalogProduct } from '../domain/CatalogProduct';
import { ProductBarcode } from '../domain/ProductBarcode';
import type { IProductRepository } from '@app/repositories';
import { IEventBus } from '@app/events';
import { EVENTS } from '@app/events';
import { v4 as uuidv4 } from "uuid";
import { Money } from '@app/shared';

export interface CreateProductInput {
  id?: string;
  businessId: number;
  name: string;
  sku?: string;
  description?: string;
  categoryId?: number;
  brandId?: number;
  unitId?: number;
  taxRateId?: number;
  barcodes?: Array<{ barcode: string; type: string; isPrimary: boolean }>;
  prices?: Array<{ priceListId: number; price: number; currency?: string; minimumQuantity?: number }>;
  userId: number;
}

export class CreateProduct {
  constructor(
    private readonly productRepo: IProductRepository,
    private readonly eventBus: IEventBus
  ) {}

  async execute(input: CreateProductInput) {
    const id = input.id || crypto.randomUUID();
    
    if (input.sku) {
      const existing = await this.productRepo.findBySku(input.sku, input.businessId);
      if (existing) {
        throw new Error(`Product with SKU ${input.sku} already exists.`);
      }
    }

    const costPrice = Money.fromDecimal(0, 'INR');
    const retailPrice = Money.fromDecimal(
      input.prices?.[0]?.price || 0,
      input.prices?.[0]?.currency || 'INR'
    );

    const aggregate = CatalogProduct.create(
      id,
      String(input.businessId),
      String(input.businessId),
      input.name,
      input.sku || `SKU-${id}`,
      costPrice,
      retailPrice,
      input.categoryId ? String(input.categoryId) : null,
      input.brandId ? String(input.brandId) : null,
      input.unitId ? String(input.unitId) : null,
      input.taxRateId ? String(input.taxRateId) : null,
      Date.now()
    );

    if (input.barcodes) {
      for (const b of input.barcodes) {
        aggregate.addBarcode(
          new ProductBarcode(b.barcode, b.type as any, b.isPrimary)
        );
      }
    }

    await this.productRepo.save(aggregate);
    const savedState = aggregate.toSnapshot();

    const businessTransactionId = `PROD-CRE-${uuidv4()}`;

    await this.eventBus.publish(EVENTS.PRODUCT_CREATED, {
      productId: aggregate.id,
      businessId: Number(savedState.businessId),
      userId: input.userId,
      businessTransactionId,
      name: savedState.name,
      barcode: savedState.barcodes?.[0]?.barcode,
      price: retailPrice.amount / 10000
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
