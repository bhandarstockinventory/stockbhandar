import { ValueObject } from '@app/shared';

export class ProductBarcode extends ValueObject {
  constructor(
    public readonly barcode: string,
    public readonly barcodeType: 'EAN13' | 'UPC' | 'CODE128' | 'CUSTOM',
    public readonly isPrimary: boolean
  ) {
    super();
    if (!barcode) throw new Error('Barcode value cannot be empty.');
  }
}
