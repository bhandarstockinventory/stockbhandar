/**
 * Product Domain Entity
 *
 * Pure TypeScript class encapsulating product business rules.
 * Zero infrastructure dependencies — testable without a database.
 *
 * Extracted from: backend/models/product.model.js
 *                 backend/controllers/product.controller.js
 *                 packages/repositories/src/postgres/PgSaleRepository.ts (stock check)
 */

export interface ProductData {
  id: number;
  businessId: number;
  name: string;
  price: number;
  costPrice: number;
  gstPercent: number;
  stock: number;
  lowStockThreshold: number;
  trackInventory: boolean;
  status: string;
  category: string;
  productType: string;
  unit: string;
  allowFractions: boolean;
  sku?: string | null;
  barcode?: string | null;
  hsnCode?: string | null;
  description?: string | null;
  weight?: number;
  volume?: number;
}

export class Product {
  public readonly id: number;
  public readonly businessId: number;
  public name: string;
  public price: number;
  public costPrice: number;
  public gstPercent: number;
  public stock: number;
  public lowStockThreshold: number;
  public trackInventory: boolean;
  public status: string;
  public category: string;
  public productType: string;
  public unit: string;
  public allowFractions: boolean;
  public sku: string | null;
  public barcode: string | null;
  public hsnCode: string | null;
  public description: string | null;
  public weight: number;
  public volume: number;

  constructor(data: ProductData) {
    this.id = data.id;
    this.businessId = data.businessId;
    this.name = data.name;
    this.price = data.price;
    this.costPrice = data.costPrice;
    this.gstPercent = data.gstPercent;
    this.stock = data.stock;
    this.lowStockThreshold = data.lowStockThreshold;
    this.trackInventory = data.trackInventory;
    this.status = data.status;
    this.category = data.category;
    this.productType = data.productType;
    this.unit = data.unit;
    this.allowFractions = data.allowFractions;
    this.sku = data.sku ?? null;
    this.barcode = data.barcode ?? null;
    this.hsnCode = data.hsnCode ?? null;
    this.description = data.description ?? null;
    this.weight = data.weight ?? 0;
    this.volume = data.volume ?? 0;
  }

  // ─── Business Rules ───────────────────────────────────────────────

  /** Product has stock at or below its configured threshold */
  get isLowStock(): boolean {
    return this.trackInventory && this.stock > 0 && this.stock <= this.lowStockThreshold;
  }

  /** Product has zero or negative stock */
  get isOutOfStock(): boolean {
    return this.trackInventory && this.stock <= 0;
  }

  /** Gross margin percentage — returns 100 if cost is zero */
  get grossMargin(): number {
    if (this.price === 0) return 0;
    if (this.costPrice === 0) return 100;
    return ((this.price - this.costPrice) / this.price) * 100;
  }

  /** GST amount for a single unit at current price */
  get unitGst(): number {
    return this.price * (this.gstPercent / 100);
  }

  /** Price including GST for a single unit */
  get priceWithGst(): number {
    return this.price + this.unitGst;
  }

  /** Whether this product is a service (not a physical good) */
  get isService(): boolean {
    return this.productType === 'service';
  }

  /**
   * Can the requested quantity be fulfilled from current stock?
   * Services and non-tracked products always return true.
   */
  canFulfill(quantity: number): boolean {
    if (this.isService) return true;
    if (!this.trackInventory) return true;
    return this.stock >= quantity;
  }

  /**
   * Deduct stock after a sale or outbound move.
   * @throws Error if insufficient stock.
   */
  deductStock(quantity: number): void {
    if (quantity <= 0) throw new Error('Deduction quantity must be positive');
    if (!this.canFulfill(quantity)) {
      throw new Error(
        `Insufficient stock for "${this.name}". Available: ${this.stock}, Requested: ${quantity}`
      );
    }
    this.stock -= quantity;
  }

  /**
   * Add stock after a purchase or inbound move.
   */
  addStock(quantity: number): void {
    if (quantity <= 0) throw new Error('Addition quantity must be positive');
    this.stock += quantity;
  }
}
