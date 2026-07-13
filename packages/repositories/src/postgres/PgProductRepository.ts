import { db, products, product_barcodes, product_prices, eq, and } from '@app/database';
import type { IProductRepository } from "../types";
import { CatalogProduct } from "@app/catalog";

export class PgProductRepository {
  async save(product: any): Promise<any> {
    throw new Error('save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.');
  }

  async upsertSnapshot(state: any): Promise<void> {
    await db.transaction(async (tx) => {
      const pId = state.productId || state.id;
      
      const existing = await tx.select().from(products).where(eq(products.id, pId));
      
      if (existing.length > 0) {
        await tx.update(products).set({
          name: state.name,
          sku: state.sku,
          isActive: state.isActive ?? true,
          updatedAt: new Date(),
        }).where(eq(products.id, pId));
      } else {
        await tx.insert(products).values({
          id: pId,
          tenantId: String(state.businessId || 1),
          businessId: String(state.businessId || 1),
          name: state.name,
          sku: state.sku,
          isActive: state.isActive ?? true,
        });
      }

      await tx.delete(product_barcodes).where(eq(product_barcodes.productId, pId));
      if (state.barcodes && state.barcodes.length > 0) {
        await tx.insert(product_barcodes).values(
          state.barcodes.map((b: any) => ({
            id: crypto.randomUUID(),
            tenantId: String(state.businessId || 1),
            productId: pId,
            barcode: b.barcode,
            barcodeType: b.barcodeType || 'EAN13',
            isPrimary: b.isPrimary || false
          }))
        );
      }

      await tx.delete(product_prices).where(eq(product_prices.productId, pId));
      if (state.prices && state.prices.length > 0) {
        await tx.insert(product_prices).values(
          state.prices.map((p: any) => ({
            id: crypto.randomUUID(),
            tenantId: String(state.businessId || 1),
            productId: pId,
            priceListId: String(p.priceListId),
            price: p.price.toString(),
            currency: p.currency || 'INR',
            effectiveFrom: new Date(p.effectiveFrom || Date.now()),
            effectiveTo: p.effectiveTo ? new Date(p.effectiveTo) : undefined,
            minimumQuantity: (p.minimumQuantity || 1).toString()
          }))
        );
      }
    });
  }

  async findById(id: string, businessId: any): Promise<any | null> {
    const row = await db.query.products.findFirst({
      where: and(eq(products.id, id), eq(products.businessId, String(businessId))),
    });
    if (!row) return null;

    const barcodes = await db.select().from(product_barcodes).where(eq(product_barcodes.productId, id));
    const prices = await db.select().from(product_prices).where(eq(product_prices.productId, id));

    return CatalogProduct.reconstitute({
      id: row.id,
      businessId: row.businessId as any,
      unitId: row.unitId || undefined,
      taxRateId: row.taxRateId || undefined,
      name: row.name,
      sku: row.sku || undefined,
      isActive: row.isActive ?? true,
      barcodes: barcodes.map(b => ({
        barcode: b.barcode,
        barcodeType: b.barcodeType as any,
        isPrimary: b.isPrimary ?? false
      })),
      prices: prices.map(p => ({
        priceListId: p.priceListId as any,
        price: parseFloat(p.price as string),
        currency: p.currency,
        effectiveFrom: p.effectiveFrom,
        effectiveTo: p.effectiveTo || undefined,
        minimumQuantity: parseFloat(p.minimumQuantity as string)
      }))
    } as any);
  }

  async findByBarcode(barcode: string, businessId: any): Promise<CatalogProduct | null> {
    const [barcodeRecord] = await db.select().from(product_barcodes).where(eq(product_barcodes.barcode, barcode));
    if (!barcodeRecord) return null;

    return this.findById(barcodeRecord.productId, businessId);
  }

  async findBySku(sku: string, businessId: any): Promise<CatalogProduct | null> {
    const row = await db.query.products.findFirst({
      where: and(eq(products.sku, sku), eq(products.businessId, String(businessId))),
    });
    if (!row) return null;
    return this.findById(row.id, businessId);
  }
}
