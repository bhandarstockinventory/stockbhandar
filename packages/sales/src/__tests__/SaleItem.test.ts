import { describe, it, expect } from 'vitest';
import { SaleItem } from '../domain/SaleItem';

describe('SaleItem Entity', () => {
  // ─── Construction ───────────────────────────────────────────
  describe('construction', () => {
    it('creates a valid sale item', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Tata Salt', quantity: 2,
        unitPrice: 28, gstPercent: 5,
      });
      expect(item.productId).toBe(1);
      expect(item.quantity).toBe(2);
      expect(item.unitPrice).toBe(28);
    });

    it('rejects zero quantity', () => {
      expect(() => new SaleItem({
        productId: 1, productName: 'X', quantity: 0,
        unitPrice: 10, gstPercent: 0,
      })).toThrow('Quantity must be positive');
    });

    it('rejects negative quantity', () => {
      expect(() => new SaleItem({
        productId: 1, productName: 'X', quantity: -1,
        unitPrice: 10, gstPercent: 0,
      })).toThrow('Quantity must be positive');
    });

    it('rejects negative unit price', () => {
      expect(() => new SaleItem({
        productId: 1, productName: 'X', quantity: 1,
        unitPrice: -10, gstPercent: 0,
      })).toThrow('Unit price cannot be negative');
    });

    it('allows zero unit price (free items)', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Free Sample', quantity: 1,
        unitPrice: 0, gstPercent: 0,
      });
      expect(item.lineTotal).toBe(0);
    });

    it('defaults costPrice to 0', () => {
      const item = new SaleItem({
        productId: 1, productName: 'X', quantity: 1,
        unitPrice: 100, gstPercent: 0,
      });
      expect(item.costPrice).toBe(0);
    });
  });

  // ─── Calculations ───────────────────────────────────────────
  describe('calculations', () => {
    it('calculates lineTotal (₹28 × 2 = ₹56)', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Salt', quantity: 2,
        unitPrice: 28, gstPercent: 0,
      });
      expect(item.lineTotal).toBe(56);
    });

    it('calculates lineGst (₹100 × 3 at 18% = ₹54)', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Widget', quantity: 3,
        unitPrice: 100, gstPercent: 18,
      });
      expect(item.lineGst).toBe(54);
    });

    it('calculates lineTotalWithGst (₹300 + ₹54 = ₹354)', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Widget', quantity: 3,
        unitPrice: 100, gstPercent: 18,
      });
      expect(item.lineTotalWithGst).toBe(354);
    });

    it('calculates lineCost', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Widget', quantity: 5,
        unitPrice: 100, gstPercent: 0, costPrice: 60,
      });
      expect(item.lineCost).toBe(300);
    });

    it('calculates lineProfit (₹500 - ₹300 = ₹200)', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Widget', quantity: 5,
        unitPrice: 100, gstPercent: 0, costPrice: 60,
      });
      expect(item.lineProfit).toBe(200);
    });

    it('handles zero GST', () => {
      const item = new SaleItem({
        productId: 1, productName: 'Exempt', quantity: 1,
        unitPrice: 50, gstPercent: 0,
      });
      expect(item.lineGst).toBe(0);
      expect(item.lineTotalWithGst).toBe(50);
    });
  });

  // ─── Serialization ──────────────────────────────────────────
  describe('toJSON', () => {
    it('returns API-friendly object', () => {
      const item = new SaleItem({
        productId: 42, productName: 'Butter', quantity: 2,
        unitPrice: 270, gstPercent: 12,
      });
      expect(item.toJSON()).toEqual({
        productId: 42,
        quantity: 2,
        unitPrice: 270,
        totalPrice: 540,
      });
    });
  });
});
