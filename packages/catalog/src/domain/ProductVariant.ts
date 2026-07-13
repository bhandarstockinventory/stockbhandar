import { ProductBarcode } from './ProductBarcode';

export interface VariantState {
  readonly name: string;
  readonly sku: string;
  readonly options: Record<string, string>;
  readonly isActive: boolean;
  readonly barcodes: ProductBarcode[];
}

export class ProductVariant {
  constructor(
    public readonly id: string,
    private _state: VariantState
  ) {}

  public name() { return this._state.name; }
  public sku() { return this._state.sku; }
  public options() { return this._state.options; }
  public isActive() { return this._state.isActive; }
  public barcodes() { return this._state.barcodes; }

  public toSnapshot() {
    return {
      id: this.id,
      name: this._state.name,
      sku: this._state.sku,
      options: { ...this._state.options },
      isActive: this._state.isActive,
      barcodes: this._state.barcodes.map(b => ({ barcode: b.barcode, barcodeType: b.barcodeType, isPrimary: b.isPrimary }))
    };
  }
}
