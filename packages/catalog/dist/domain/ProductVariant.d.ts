import { ProductBarcode } from './ProductBarcode';
export interface VariantState {
    readonly name: string;
    readonly sku: string;
    readonly options: Record<string, string>;
    readonly isActive: boolean;
    readonly barcodes: ProductBarcode[];
}
export declare class ProductVariant {
    readonly id: string;
    private _state;
    constructor(id: string, _state: VariantState);
    name(): string;
    sku(): string;
    options(): Record<string, string>;
    isActive(): boolean;
    barcodes(): ProductBarcode[];
    toSnapshot(): {
        id: string;
        name: string;
        sku: string;
        options: {
            [x: string]: string;
        };
        isActive: boolean;
        barcodes: {
            barcode: string;
            barcodeType: "EAN13" | "UPC" | "CODE128" | "CUSTOM";
            isPrimary: boolean;
        }[];
    };
}
