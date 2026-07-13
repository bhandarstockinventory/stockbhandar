import { BaseProjection } from '@app/platform';
import { DomainEvent } from '@app/platform';
export interface DailySalesRecord {
    date: string;
    totalSales: number;
    totalRevenue: number;
    totalTax: number;
}
export declare class DailySalesProjection extends BaseProjection {
    private dailyRecords;
    constructor();
    handle(event: DomainEvent): Promise<void>;
    rebuild(): Promise<void>;
    getRecord(date: string): DailySalesRecord | undefined;
}
//# sourceMappingURL=DailySalesProjection.d.ts.map