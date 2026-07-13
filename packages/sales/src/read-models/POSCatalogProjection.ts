import { BaseProjection } from '@app/platform';

export interface POSProduct {
  id: string;
  name: string;
  price: number;
  availableStock: number;
  barcode?: string;
}

export class POSCatalogProjection extends BaseProjection {
  private products = new Map<string, POSProduct>();

  constructor() {
    super('POSCatalogProjection');
  }

  loadInitialState(products: POSProduct[]) {
    this.products.clear();
    for (const p of products) {
      this.products.set(p.id, p);
    }
  }

  async handle(event: any): Promise<void> {
    if (event.type === 'CatalogProductCreated') {
      const id = event.aggregateId || event.payload.id || event.payload.productId;
      this.products.set(id, {
        id: id,
        name: event.payload.name,
        price: event.payload.prices?.[0]?.price || 0,
        availableStock: 0,
        barcode: event.payload.barcodes?.[0]?.barcode
      });
    } else if (event.type === 'CatalogProductUpdated') {
      const product = this.products.get(event.aggregateId);
      if (product) {
        product.name = event.payload.name || product.name;
        // Optionally update other fields if they change
      }
    } else if (event.type === 'StockAdjusted' || event.type === 'StockReceived') {
      const product = this.products.get(event.payload.productId);
      if (product) {
        if (event.type === 'StockAdjusted') {
          product.availableStock += (event.payload.quantityAdjusted || 0);
        } else {
          product.availableStock += (event.payload.quantityReceived || 0);
        }
      }
    } else if (event.type === 'SaleCompleted') {
      // Deduct stock optimistically
      for (const item of event.payload.items || []) {
        const product = this.products.get(item.productId || item.lineItemId);
        if (product) {
          product.availableStock -= item.quantity;
        }
      }
    }
  }

  getAll(): POSProduct[] {
    return Array.from(this.products.values());
  }
  
  getById(id: string): POSProduct | undefined {
    return this.products.get(id);
  }

  search(query: string): POSProduct[] {
    const lowerQuery = query.toLowerCase();
    return this.getAll().filter(p => 
      p.name.toLowerCase().includes(lowerQuery) || 
      (p.barcode && p.barcode.includes(query))
    );
  }

  async rebuild(): Promise<void> {
    this.products.clear();
  }
}
