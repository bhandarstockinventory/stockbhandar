import { GoodsReceiptNote } from '../domain/GoodsReceiptNote';

export interface InspectionDecision {
  readonly status: 'RECEIVED' | 'INSPECTED' | 'COMPLETED';
  readonly qualityStatus: 'PENDING' | 'PASSED' | 'FAILED' | 'PARTIAL';
  readonly autoInspect: boolean;
}

export interface IGoodsInspectionPolicy {
  evaluate(grn: GoodsReceiptNote): Promise<InspectionDecision>;
}
