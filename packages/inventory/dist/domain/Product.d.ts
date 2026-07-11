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
export declare class Product {
    readonly id: number;
    readonly businessId: number;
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
    sku: string | null;
    barcode: string | null;
    hsnCode: string | null;
    description: string | null;
    weight: number;
    volume: number;
    constructor(data: ProductData);
    /** Product has stock at or below its configured threshold */
    get isLowStock(): boolean;
    /** Product has zero or negative stock */
    get isOutOfStock(): boolean;
    /** Gross margin percentage — returns 100 if cost is zero */
    get grossMargin(): number;
    /** GST amount for a single unit at current price */
    get unitGst(): number;
    /** Price including GST for a single unit */
    get priceWithGst(): number;
    /** Whether this product is a service (not a physical good) */
    get isService(): boolean;
    /**
     * Can the requested quantity be fulfilled from current stock?
     * Services and non-tracked products always return true.
     */
    canFulfill(quantity: number): boolean;
    /**
     * Deduct stock after a sale or outbound move.
     * @throws Error if insufficient stock.
     */
    deductStock(quantity: number): void;
    /**
     * Add stock after a purchase or inbound move.
     */
    addStock(quantity: number): void;
}
//# sourceMappingURL=Product.d.ts.map