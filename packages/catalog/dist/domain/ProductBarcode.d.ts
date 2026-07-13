import { ValueObject } from '@app/shared';
export declare class ProductBarcode extends ValueObject {
    readonly barcode: string;
    readonly barcodeType: 'EAN13' | 'UPC' | 'CODE128' | 'CUSTOM';
    readonly isPrimary: boolean;
    constructor(barcode: string, barcodeType: 'EAN13' | 'UPC' | 'CODE128' | 'CUSTOM', isPrimary: boolean);
}
