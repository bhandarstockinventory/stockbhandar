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
    sku: string | null;
    barcode: string | null;
    hsnCode: string | null;
    description: string | null;
    constructor(data: ProductData);
    canFulfill(quantity: number): boolean;
    deductStock(quantity: number): void;
    addStock(quantity: number): void;
}
//# sourceMappingURL=Product.d.ts.map