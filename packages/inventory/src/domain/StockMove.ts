/**
 * StockMove Domain Entity
 *
 * Enforces movement invariants at construction time.
 * A StockMove is immutable once created — if invariants pass,
 * it is safe to persist.
 *
 * Extracted from: packages/repositories/src/postgres/PgInventoryRepository.ts
 *                 (createMove lines 20-36 — location type logic)
 */

export type LocationType = 'INTERNAL' | 'SUPPLIER' | 'CUSTOMER' | 'LOSS';

export interface Location {
  id: number;
  type: LocationType;
  name: string;
}

export class StockMove {
  public readonly productId: number;
  public readonly businessId: number;
  public readonly qty: number;
  public readonly source: Location;
  public readonly dest: Location;
  public readonly reference: string;
  public readonly userId: number;

  constructor(data: {
    productId: number;
    businessId: number;
    qty: number;
    source: Location;
    dest: Location;
    reference?: string;
    userId: number;
  }) {
    // ── Invariant: quantity must be positive ──────────────────────
    if (data.qty <= 0) {
      throw new Error('Move quantity must be positive');
    }

    // ── Invariant: source and destination cannot be the same ─────
    if (data.source.id === data.dest.id) {
      throw new Error('Source and destination cannot be the same');
    }

    this.productId = data.productId;
    this.businessId = data.businessId;
    this.qty = data.qty;
    this.source = data.source;
    this.dest = data.dest;
    this.reference = data.reference || 'Manual Move';
    this.userId = data.userId;
  }

  // ─── Derived Business Rules ─────────────────────────────────────

  /**
   * How this move affects the product's stock count:
   *  - Positive: stock increases (inbound to INTERNAL)
   *  - Negative: stock decreases (outbound from INTERNAL)
   *  - Zero: internal-to-internal transfer (no net change)
   */
  get stockImpact(): number {
    const fromInternal = this.source.type === 'INTERNAL';
    const toInternal = this.dest.type === 'INTERNAL';

    if (fromInternal && !toInternal) return -this.qty;
    if (!fromInternal && toInternal) return this.qty;
    return 0; // INTERNAL → INTERNAL or external → external
  }

  /** Whether this move reduces stock (outbound) */
  get isOutbound(): boolean {
    return this.stockImpact < 0;
  }

  /** Whether this move increases stock (inbound) */
  get isInbound(): boolean {
    return this.stockImpact > 0;
  }

  /** Whether this is a pure transfer with no stock impact */
  get isTransfer(): boolean {
    return this.stockImpact === 0;
  }
}
