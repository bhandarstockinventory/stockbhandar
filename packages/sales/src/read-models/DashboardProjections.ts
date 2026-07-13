import { BaseProjection } from '@app/platform';

export interface SalesSummary {
  todaysSales: number;
  todaysOrders: number;
  lowStockCount: number;
}

export class SalesSummaryProjection extends BaseProjection {
  private summary: SalesSummary = { todaysSales: 0, todaysOrders: 0, lowStockCount: 0 };
  
  constructor() {
    super('SalesSummaryProjection');
  }

  async handle(event: any): Promise<void> {
    if (event.type === 'SaleCompleted') {
      this.summary.todaysOrders++;
      this.summary.todaysSales += event.payload.totals?.grandTotal?.amount || event.payload.totals?.grandTotal || 0;
    }
  }

  async rebuild(): Promise<void> {
    this.summary = { todaysSales: 0, todaysOrders: 0, lowStockCount: 0 };
  }

  getSummary(): SalesSummary {
    return this.summary;
  }
}

export class TopProductsProjection extends BaseProjection {
  private productSales = new Map<string, { name: string, quantity: number }>();
  
  constructor() {
    super('TopProductsProjection');
  }

  async handle(event: any): Promise<void> {
    if (event.type === 'SaleCompleted') {
      const items = event.payload.totals?.items || event.payload.items || [];
      for (const item of items) {
        const existing = this.productSales.get(item.productId) || { name: item.name || item.productId, quantity: 0 };
        existing.quantity += item.quantity;
        this.productSales.set(item.productId, existing);
      }
    }
  }

  async rebuild(): Promise<void> {
    this.productSales.clear();
  }

  getTopProducts(limit: number = 5) {
    return Array.from(this.productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit);
  }
}

export interface SyncStatus {
  isOnline: boolean;
  pendingEvents: number;
  lastSync: number | null;
}

export class SyncStatusProjection extends BaseProjection {
  private status: SyncStatus = {
    isOnline: true,
    pendingEvents: 0,
    lastSync: Date.now()
  };

  constructor() {
    super('SyncStatusProjection');
  }

  async handle(event: any): Promise<void> {
    if (event.type === 'NetworkStatusChanged') {
      this.status.isOnline = event.payload.isOnline;
    } else if (event.type === 'SyncCompleted') {
      this.status.lastSync = Date.now();
      this.status.pendingEvents = 0;
    } else if (event.type === 'EventQueued') {
      this.status.pendingEvents++;
    }
  }

  async rebuild(): Promise<void> {
    this.status = {
      isOnline: true,
      pendingEvents: 0,
      lastSync: Date.now()
    };
  }

  getStatus(): SyncStatus {
    return this.status;
  }
}
