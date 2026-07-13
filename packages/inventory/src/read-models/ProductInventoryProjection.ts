import { BaseProjection, DomainEvent } from '@app/platform';

export interface ProductInventoryState {
  productId: string;
  name: string;
  sku?: string;
  category?: string;
  brand?: string;
  
  // Stock globally or per primary warehouse (simplified for reference)
  availableStock: number;
  reservedStock: number;
  totalStock: number; // available + reserved
  
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

export class ProductInventoryProjection extends BaseProjection {
  private view: Map<string, ProductInventoryState> = new Map();

  constructor() {
    super('ProductInventoryProjection');
  }

  loadInitialState(products: ProductInventoryState[]) {
    this.view.clear();
    for (const p of products) {
      this.view.set(p.productId, p);
    }
  }

  async handle(event: DomainEvent): Promise<void> {
    const payload = event.payload as any;

    if (event.type === 'CatalogProductCreated') {
      this.view.set(event.metadata.aggregateId, {
        productId: event.metadata.aggregateId,
        name: payload.name,
        sku: payload.sku,
        availableStock: 0,
        reservedStock: 0,
        totalStock: 0,
        status: 'OUT_OF_STOCK'
      });
    }

    if (event.type === 'StockAdjusted') {
      const [productId] = event.metadata.aggregateId.split('_'); // 'productId_locationId'
      const state = this.view.get(productId);
      if (state) {
        state.availableStock += payload.adjustment.amount;
        this.recalculateStatus(state);
      }
    }

    if (event.type === 'StockReserved') {
      const [productId] = event.metadata.aggregateId.split('_');
      const state = this.view.get(productId);
      if (state) {
        state.availableStock -= payload.amount.amount;
        state.reservedStock += payload.amount.amount;
        this.recalculateStatus(state);
      }
    }
  }

  private recalculateStatus(state: ProductInventoryState) {
    state.totalStock = state.availableStock + state.reservedStock;
    if (state.availableStock <= 0) state.status = 'OUT_OF_STOCK';
    else if (state.availableStock < 5) state.status = 'LOW_STOCK';
    else state.status = 'IN_STOCK';
  }

  async rebuild(): Promise<void> {
    this.view.clear();
  }

  // Used by the DataGrid
  getAll(): ProductInventoryState[] {
    return Array.from(this.view.values());
  }
}
