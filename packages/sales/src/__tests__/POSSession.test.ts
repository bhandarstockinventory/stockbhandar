import { describe, it, expect } from 'vitest';
import { POSSession } from '../domain/POSSession';

describe('POSSession Entity', () => {
  // ─── Construction ───────────────────────────────────────────
  describe('construction', () => {
    it('creates a valid session', () => {
      const s = new POSSession({ openingCash: 500 });
      expect(s.openingCash).toBe(500);
      expect(s.cashSales).toBe(0);
      expect(s.cashIn).toBe(0);
      expect(s.cashOut).toBe(0);
      expect(s.closingCash).toBeNull();
    });

    it('rejects negative opening cash', () => {
      expect(() => new POSSession({ openingCash: -100 })).toThrow('Opening cash cannot be negative');
    });

    it('allows zero opening cash', () => {
      const s = new POSSession({ openingCash: 0 });
      expect(s.openingCash).toBe(0);
    });
  });

  // ─── Expected Cash ─────────────────────────────────────────
  describe('expectedCash', () => {
    it('opening only', () => {
      const s = new POSSession({ openingCash: 500 });
      expect(s.expectedCash).toBe(500);
    });

    it('opening + cash sales', () => {
      const s = new POSSession({ openingCash: 500, cashSales: 1200 });
      expect(s.expectedCash).toBe(1700);
    });

    it('opening + cash sales + cash in', () => {
      const s = new POSSession({ openingCash: 500, cashSales: 1200, cashIn: 300 });
      expect(s.expectedCash).toBe(2000);
    });

    it('full formula: opening + sales + in - out', () => {
      const s = new POSSession({
        openingCash: 500, cashSales: 1200, cashIn: 300, cashOut: 100,
      });
      // 500 + 1200 + 300 - 100 = 1900
      expect(s.expectedCash).toBe(1900);
    });
  });

  // ─── Cash Difference ────────────────────────────────────────
  describe('cashDifference', () => {
    it('returns null when session is open', () => {
      const s = new POSSession({ openingCash: 500, cashSales: 1000 });
      expect(s.cashDifference).toBeNull();
    });

    it('returns 0 when balanced', () => {
      const s = new POSSession({
        openingCash: 500, cashSales: 1000, closingCash: 1500,
      });
      expect(s.cashDifference).toBe(0);
      expect(s.isBalanced).toBe(true);
    });

    it('returns positive for surplus', () => {
      const s = new POSSession({
        openingCash: 500, cashSales: 1000, closingCash: 1600,
      });
      expect(s.cashDifference).toBe(100);
      expect(s.hasSurplus).toBe(true);
      expect(s.hasShortage).toBe(false);
    });

    it('returns negative for shortage', () => {
      const s = new POSSession({
        openingCash: 500, cashSales: 1000, closingCash: 1400,
      });
      expect(s.cashDifference).toBe(-100);
      expect(s.hasShortage).toBe(true);
      expect(s.hasSurplus).toBe(false);
    });

    it('treats tiny floating point difference as balanced', () => {
      const s = new POSSession({
        openingCash: 500, cashSales: 1000, closingCash: 1500.005,
      });
      expect(s.isBalanced).toBe(true);
    });
  });
});
