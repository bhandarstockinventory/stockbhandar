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
export declare class StockMove {
    readonly productId: number;
    readonly businessId: number;
    readonly qty: number;
    readonly source: Location;
    readonly dest: Location;
    readonly reference: string;
    readonly userId: number;
    constructor(data: {
        productId: number;
        businessId: number;
        qty: number;
        source: Location;
        dest: Location;
        reference?: string;
        userId: number;
    });
    /**
     * How this move affects the product's stock count:
     *  - Positive: stock increases (inbound to INTERNAL)
     *  - Negative: stock decreases (outbound from INTERNAL)
     *  - Zero: internal-to-internal transfer (no net change)
     */
    get stockImpact(): number;
    /** Whether this move reduces stock (outbound) */
    get isOutbound(): boolean;
    /** Whether this move increases stock (inbound) */
    get isInbound(): boolean;
    /** Whether this is a pure transfer with no stock impact */
    get isTransfer(): boolean;
}
//# sourceMappingURL=StockMove.d.ts.map