// @ts-nocheck
/**
 * CheckoutService — Application Service
 *
 * Orchestrates the checkout flow:
 *   1. Validate session
 *   2. Load products, validate stock
 *   3. Build SaleItem entities (price/GST math)
 *   4. Build Sale entity (totals/status)
 *   5. Persist via repository
 *   6. Publish SaleCompleted event (stock deduction + CRM handled by handlers)
 *
 * Adheres to: ADR-009 (Layered Architecture), ADR-007 (Event-Driven)
 */

import type { ISaleRepository } from '../domain/ISaleRepository';
import { SaleItem } from '../domain/SaleItem';
import { Sale } from '../domain/Sale';

class Product {
  id: number;
  name: string;
  price: number;
  costPrice: number;
  gstPercent: number;
  stock: number;
  
  constructor(data: any) {
    this.id = data.id;
    this.name = data.name;
    this.price = data.price;
    this.costPrice = data.costPrice;
    this.gstPercent = data.gstPercent;
    this.stock = data.stock;
  }
  
  canFulfill(qty: number): boolean {
    return this.stock >= qty;
  }
}

// ─── Minimal Interfaces ───────────────────────────────────────────

export interface IProductRepoForCheckout {
  findById(id: number, businessId: number): Promise<any | null>;
}

export interface ISaleRepoForCheckout {
  createSale(data: {
    businessId: number;
    userId: number;
    sessionId: number;
    customerId?: number | null;
    items: { productId: number; quantity: number; unitPrice?: number }[];
    discountAmount?: number;
    paymentType?: string;
  }): Promise<any>;
}

export interface ISessionRepoForCheckout {
  getActiveSession(businessId: number, userId: number): Promise<any | null>;
}

export interface IEventBusForCheckout {
  publish<T>(event: string, payload: T): Promise<void>;
}

// ─── Service ──────────────────────────────────────────────────────

export class CheckoutService {
  constructor(
    private productRepo: IProductRepoForCheckout,
    private saleRepo: ISaleRepoForCheckout,
    private sessionRepo: ISessionRepoForCheckout,
    private eventBus: IEventBusForCheckout,
  ) {}

  /**
   * Execute a checkout.
   *
   * @throws Error if no active session, product not found, insufficient stock,
   *         empty items, or credit sale without customer.
   */
  async checkout(
    businessId: number,
    userId: number,
    data: {
      items: { productId: number; quantity: number; unitPrice?: number }[];
      discountAmount?: number;
      paymentType?: string;
      customerId?: number | null;
    },
  ) {
    // 1. Validate items array
    if (!data.items || data.items.length === 0) {
      throw new Error('items array is required and must not be empty.');
    }

    // 2. Validate credit sales require customer
    if (data.paymentType === 'Customer Account' && !data.customerId) {
      throw new Error('Customer selection is required when checking out on credit.');
    }

    // 3. Validate active session
    const session = await this.sessionRepo.getActiveSession(businessId, userId);
    if (!session) {
      throw new Error('Cannot process sale: No active POS session found.');
    }

    // 4. Load and validate all products, build SaleItem entities
    const saleItems: SaleItem[] = [];

    for (const item of data.items) {
      const raw = await this.productRepo.findById(item.productId, businessId);
      if (!raw) {
        throw new Error(`Product ID ${item.productId} not found.`);
      }

      const product = this.hydrateProduct(raw);

      if (!product.canFulfill(item.quantity)) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}`
        );
      }

      const unitPrice = item.unitPrice !== undefined
        ? parseFloat(String(item.unitPrice))
        : product.price;

      saleItems.push(new SaleItem({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice,
        gstPercent: product.gstPercent,
        costPrice: product.costPrice,
      }));
    }

    // 5. Build Sale entity
    const sale = new Sale({
      items: saleItems,
      discountAmount: data.discountAmount,
      paymentType: data.paymentType as any,
      customerId: data.customerId,
    });

    // 6. Persist via repository (ONLY inserts sale + sale_items now)
    const result = await this.saleRepo.createSale({
      businessId,
      userId,
      sessionId: session.id,
      customerId: sale.customerId,
      items: sale.items.map(i => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      discountAmount: sale.discountAmount,
      paymentType: sale.paymentType,
    });

    // 7. Publish SaleCompleted event
    //    Handlers will: deduct stock, create inventory logs, update customer due
    await this.eventBus.publish('SaleCompleted', {
      saleId: result.id,
      businessId,
      userId,
      items: sale.items.map(i => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
      customerId: sale.customerId,
      total: sale.total,
      isCredit: sale.isCredit,
    });

    return result;
  }

  // ─── Private Helpers ────────────────────────────────────────────

  private hydrateProduct(raw: any): Product {
    return new Product({
      id: raw.id,
      businessId: raw.business_id,
      name: raw.name,
      price: parseFloat(raw.price),
      costPrice: parseFloat(raw.cost_price || '0'),
      gstPercent: parseFloat(raw.gst_percent || '0'),
      stock: parseInt(raw.stock, 10),
      lowStockThreshold: parseInt(raw.low_stock_threshold || '10', 10),
      trackInventory: raw.track_inventory !== false,
      status: raw.status || 'active',
      category: raw.category || 'General',
      productType: raw.product_type || 'goods',
      unit: raw.unit || 'pcs',
      allowFractions: raw.allow_fractions || false,
      sku: raw.sku,
      barcode: raw.barcode,
      hsnCode: raw.hsn_code,
      description: raw.description,
      weight: parseFloat(raw.weight || '0'),
      volume: parseFloat(raw.volume || '0'),
    });
  }
}
