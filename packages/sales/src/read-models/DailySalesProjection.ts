import { BaseProjection } from '@app/platform';
import { DomainEvent } from '@app/platform';

export interface DailySalesRecord {
  date: string; // YYYY-MM-DD
  totalSales: number;
  totalRevenue: number;
  totalTax: number;
}

export class DailySalesProjection extends BaseProjection {
  private dailyRecords: Map<string, DailySalesRecord> = new Map();

  constructor() {
    super('DailySalesProjection');
  }

  async handle(event: DomainEvent): Promise<void> {
    if (event.type === 'SaleCompleted') {
      const payload = event.payload as any; // totals, payments
      const date = new Date(event.metadata.timestamp).toISOString().split('T')[0];
      
      let record = this.dailyRecords.get(date);
      if (!record) {
        record = { date, totalSales: 0, totalRevenue: 0, totalTax: 0 };
        this.dailyRecords.set(date, record);
      }

      record.totalSales += 1;
      record.totalRevenue += payload.totals.grandTotal.amount;
      record.totalTax += payload.totals.taxTotal.amount;
      
      // In reality, this would save to a specialized Read Model table in SQLite/Dexie
    }
  }

  async rebuild(): Promise<void> {
    this.dailyRecords.clear();
    // Query event store for all 'SaleCompleted' events and replay
  }

  getRecord(date: string): DailySalesRecord | undefined {
    return this.dailyRecords.get(date);
  }
}
