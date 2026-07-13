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
  public id: number;
  public businessId: number;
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
  }

  canFulfill(quantity: number): boolean {
    if (this.productType === 'service') return true;
    if (!this.trackInventory) return true;
    return this.stock >= quantity;
  }

  deductStock(quantity: number): void {
    this.stock -= quantity;
  }

  addStock(quantity: number): void {
    this.stock += quantity;
  }
}
