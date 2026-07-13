import { IGoodsInspectionPolicy, InspectionDecision } from './IGoodsInspectionPolicy';
import { GoodsReceiptNote } from '../domain/GoodsReceiptNote';

export interface GoodsInspectionRule {
  shouldInspect(grn: GoodsReceiptNote): boolean;
}

export class AlwaysInspectRule implements GoodsInspectionRule {
  shouldInspect(): boolean {
    return true;
  }
}

export class SupplierRatingInspectionRule implements GoodsInspectionRule {
  constructor(
    private readonly supplierRatingProvider: (supplierId: string) => Promise<number> | number,
    private readonly minPassingRating: number = 80
  ) {}

  async shouldInspectAsync(grn: GoodsReceiptNote): Promise<boolean> {
    const rating = await this.supplierRatingProvider(grn.supplierId());
    return rating < this.minPassingRating;
  }

  shouldInspect(grn: GoodsReceiptNote): boolean {
    // Falls back to async check or default behavior
    return false;
  }
}

export class StandardGoodsInspectionPolicy implements IGoodsInspectionPolicy {
  private readonly rules: GoodsInspectionRule[] = [];

  constructor(rulesOrRequired: boolean | GoodsInspectionRule[]) {
    if (typeof rulesOrRequired === 'boolean') {
      if (rulesOrRequired) {
        this.rules.push(new AlwaysInspectRule());
      }
    } else {
      this.rules = rulesOrRequired;
    }
  }

  public async evaluate(grn: GoodsReceiptNote): Promise<InspectionDecision> {
    let requiresInspection = false;
    for (const rule of this.rules) {
      if (rule.shouldInspect(grn)) {
        requiresInspection = true;
        break;
      }
      if ((rule as any).shouldInspectAsync) {
        const res = await (rule as any).shouldInspectAsync(grn);
        if (res) {
          requiresInspection = true;
          break;
        }
      }
    }

    if (requiresInspection) {
      return {
        status: 'RECEIVED',
        qualityStatus: 'PENDING',
        autoInspect: false
      };
    }

    return {
      status: 'COMPLETED',
      qualityStatus: 'PASSED',
      autoInspect: true
    };
  }
}
