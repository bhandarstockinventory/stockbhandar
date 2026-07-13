import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Money } from '@app/shared';
import { ProductBarcode } from './ProductBarcode';
import { ProductVariant } from './ProductVariant';
import { InvalidSkuException } from '../exceptions/Exceptions';
import { 
  CatalogProductCreated, 
  CatalogProductUpdated, 
  BarcodeAddedToProduct, 
  VariantAddedToProduct 
} from '../events/CatalogEvents';

export interface CatalogProductState {
  readonly tenantId: string;
  readonly businessId: string;
  readonly categoryId: string | null;
  readonly brandId: string | null;
  readonly unitId: string | null;
  readonly taxCategoryId: string | null;
  readonly name: string;
  readonly sku: string;
  readonly description: string | null;
  readonly costPrice: Money;
  readonly retailPrice: Money;
  readonly trackInventory: boolean;
  readonly reorderLevel: number;
  readonly isActive: boolean;
  readonly barcodes: ProductBarcode[];
  readonly variants: ProductVariant[];
}

export class CatalogProduct implements AggregateRoot<CatalogProductState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: CatalogProductState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public categoryId() { return this._state.categoryId; }
  public brandId() { return this._state.brandId; }
  public unitId() { return this._state.unitId; }
  public taxCategoryId() { return this._state.taxCategoryId; }
  public name() { return this._state.name; }
  public sku() { return this._state.sku; }
  public description() { return this._state.description; }
  public costPrice() { return this._state.costPrice; }
  public retailPrice() { return this._state.retailPrice; }
  public trackInventory() { return this._state.trackInventory; }
  public reorderLevel() { return this._state.reorderLevel; }
  public barcodes() { return this._state.barcodes; }
  public variants() { return this._state.variants; }
  public isActive() { return this._state.isActive; }

  public static create(
    id: string,
    tenantId: string,
    businessId: string,
    name: string,
    sku: string,
    costPrice: Money,
    retailPrice: Money,
    categoryId: string | null,
    brandId: string | null,
    unitId: string | null,
    taxCategoryId: string | null,
    createdAt: number
  ): CatalogProduct {
    if (!sku) throw new InvalidSkuException(sku);

    const product = new CatalogProduct(id, 1, false, createdAt, createdAt, {
      tenantId,
      businessId,
      categoryId,
      brandId,
      unitId,
      taxCategoryId,
      name,
      sku,
      description: null,
      costPrice,
      retailPrice,
      trackInventory: true,
      reorderLevel: 0,
      isActive: true,
      barcodes: [],
      variants: []
    });

    product._domainEvents.push(new CatalogProductCreated(id, sku, name));
    return product;
  }

  public static reconstitute(data: any): CatalogProduct {
    return new CatalogProduct(
      data.id,
      data.version ?? 1,
      false,
      data.createdAt ?? Date.now(),
      data.updatedAt ?? Date.now(),
      {
        tenantId: data.tenantId || String(data.businessId),
        businessId: String(data.businessId),
        categoryId: data.categoryId || null,
        brandId: data.brandId || null,
        unitId: data.unitId || null,
        taxCategoryId: data.taxCategoryId || data.taxRateId || null,
        name: data.name,
        sku: data.sku || '',
        description: data.description || null,
        costPrice: data.costPrice ? Money.fromDecimal(parseFloat(data.costPrice), 'INR') : Money.fromDecimal(0, 'INR'),
        retailPrice: data.retailPrice ? Money.fromDecimal(parseFloat(data.retailPrice), 'INR') : Money.fromDecimal(0, 'INR'),
        trackInventory: data.trackInventory ?? true,
        reorderLevel: data.reorderLevel ? parseFloat(data.reorderLevel) : 0,
        isActive: data.isActive ?? true,
        barcodes: (data.barcodes || []).map((b: any) => new ProductBarcode(b.barcode, b.barcodeType || 'EAN13', b.isPrimary)),
        variants: []
      }
    );
  }

  public updateDetails(name: string, sku: string): void {
    if (!sku) throw new InvalidSkuException(sku);
    this._state = { ...this._state, name, sku };
    this.version++;
    this._domainEvents.push(new CatalogProductUpdated(this.id, name, sku));
  }

  public addBarcode(barcode: ProductBarcode): void {
    this._state.barcodes.push(barcode);
    this.version++;
    this._domainEvents.push(new BarcodeAddedToProduct(this.id, barcode.barcode));
  }

  public addVariant(variant: ProductVariant): void {
    if (this._state.variants.some(v => v.sku() === variant.sku() || v.id === variant.id)) {
      throw new Error(`Variant SKU '${variant.sku()}' or ID '${variant.id}' already exists.`);
    }
    this._state.variants.push(variant);
    this.version++;
    this._domainEvents.push(new VariantAddedToProduct(this.id, variant.id, variant.sku()));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
  toSnapshot(): CatalogProductState {
    return {
      ...this._state,
      costPrice: this._state.costPrice,
      retailPrice: this._state.retailPrice,
      barcodes: this._state.barcodes.map(b => ({ barcode: b.barcode, barcodeType: b.barcodeType, isPrimary: b.isPrimary }) as any),
      variants: this._state.variants.map(v => v.toSnapshot() as any)
    };
  }
}
export type CatalogProductStateSnapshot = ReturnType<CatalogProduct['toSnapshot']>;
