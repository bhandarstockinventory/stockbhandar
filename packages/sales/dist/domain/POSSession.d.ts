/**
 * POSSession Domain Entity
 *
 * Encapsulates the cash-drawer math for a POS session.
 * Pure calculations — no database or IO.
 *
 * Extracted from: PgSessionRepository.calculateExpectedCash()
 *                 PgSessionRepository.getSessionSummary() (lines 57-61)
 */
export declare class POSSession {
    readonly openingCash: number;
    readonly cashSales: number;
    readonly cashIn: number;
    readonly cashOut: number;
    readonly closingCash: number | null;
    constructor(data: {
        openingCash: number;
        cashSales?: number;
        cashIn?: number;
        cashOut?: number;
        closingCash?: number | null;
    });
    /**
     * Expected cash in the drawer.
     * Formula: opening + cash sales + manual cash-in - manual cash-out
     *
     * This is the formula from PgSessionRepository.calculateExpectedCash()
     */
    get expectedCash(): number;
    /**
     * Difference between actual closing cash and expected.
     * Positive = surplus (more cash than expected)
     * Negative = shortage (less cash than expected)
     * null = session still open
     */
    get cashDifference(): number | null;
    /** Whether there's a shortage (cashier owes money) */
    get hasShortage(): boolean;
    /** Whether there's a surplus (extra cash) */
    get hasSurplus(): boolean;
    /** Whether the session is balanced */
    get isBalanced(): boolean;
}
//# sourceMappingURL=POSSession.d.ts.map