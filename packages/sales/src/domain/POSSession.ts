/**
 * POSSession Domain Entity
 *
 * Encapsulates the cash-drawer math for a POS session.
 * Pure calculations — no database or IO.
 *
 * Extracted from: PgSessionRepository.calculateExpectedCash()
 *                 PgSessionRepository.getSessionSummary() (lines 57-61)
 */

export class POSSession {
  public readonly openingCash: number;
  public readonly cashSales: number;
  public readonly cashIn: number;
  public readonly cashOut: number;
  public readonly closingCash: number | null;

  constructor(data: {
    openingCash: number;
    cashSales?: number;
    cashIn?: number;
    cashOut?: number;
    closingCash?: number | null;
  }) {
    if (data.openingCash < 0) throw new Error('Opening cash cannot be negative');

    this.openingCash = data.openingCash;
    this.cashSales = data.cashSales ?? 0;
    this.cashIn = data.cashIn ?? 0;
    this.cashOut = data.cashOut ?? 0;
    this.closingCash = data.closingCash ?? null;
  }

  // ─── Calculations ────────────────────────────────────────────

  /**
   * Expected cash in the drawer.
   * Formula: opening + cash sales + manual cash-in - manual cash-out
   *
   * This is the formula from PgSessionRepository.calculateExpectedCash()
   */
  get expectedCash(): number {
    return this.openingCash + this.cashSales + this.cashIn - this.cashOut;
  }

  /**
   * Difference between actual closing cash and expected.
   * Positive = surplus (more cash than expected)
   * Negative = shortage (less cash than expected)
   * null = session still open
   */
  get cashDifference(): number | null {
    if (this.closingCash === null) return null;
    return this.closingCash - this.expectedCash;
  }

  /** Whether there's a shortage (cashier owes money) */
  get hasShortage(): boolean {
    const diff = this.cashDifference;
    if (diff === null) return false;
    return diff < -0.01; // tolerance for floating point
  }

  /** Whether there's a surplus (extra cash) */
  get hasSurplus(): boolean {
    const diff = this.cashDifference;
    if (diff === null) return false;
    return diff > 0.01;
  }

  /** Whether the session is balanced */
  get isBalanced(): boolean {
    const diff = this.cashDifference;
    if (diff === null) return false;
    return Math.abs(diff) <= 0.01;
  }
}
