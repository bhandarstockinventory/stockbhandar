import { describe, it, expect } from 'vitest';
import { Product } from '../domain/Product';

function makeProduct(overrides: Partial<Parameters<typeof Product['prototype']['constructor']>[0]> = {}) {
  return new Product({
    id: 1,
    businessId: 1,
    name: 'Test Product',
    price: 100,
    costPrice: 60,
    gstPercent: 18,
    stock: 50,
    lowStockThreshold: 10,
    trackInventory: true,
    status: 'active',
    category: 'General',
    productType: 'goods',
    unit: 'pcs',
    allowFractions: false,
    ...overrides,
  });
}

describe('Product Entity', () => {
  // ─── Low Stock ──────────────────────────────────────────────
  describe('isLowStock', () => {
    it('returns true when stock is at threshold', () => {
      const p = makeProduct({ stock: 10, lowStockThreshold: 10 });
      expect(p.isLowStock).toBe(true);
    });

    it('returns true when stock is below threshold but above zero', () => {
      const p = makeProduct({ stock: 3, lowStockThreshold: 10 });
      expect(p.isLowStock).toBe(true);
    });

    it('returns false when stock is above threshold', () => {
      const p = makeProduct({ stock: 50, lowStockThreshold: 10 });
      expect(p.isLowStock).toBe(false);
    });

    it('returns false when stock is zero (that is out-of-stock)', () => {
      const p = makeProduct({ stock: 0, lowStockThreshold: 10 });
      expect(p.isLowStock).toBe(false);
    });

    it('returns false when tracking is off', () => {
      const p = makeProduct({ stock: 3, lowStockThreshold: 10, trackInventory: false });
      expect(p.isLowStock).toBe(false);
    });
  });

  // ─── Out of Stock ───────────────────────────────────────────
  describe('isOutOfStock', () => {
    it('returns true when stock is zero', () => {
      const p = makeProduct({ stock: 0 });
      expect(p.isOutOfStock).toBe(true);
    });

    it('returns false when stock is above zero', () => {
      const p = makeProduct({ stock: 1 });
      expect(p.isOutOfStock).toBe(false);
    });

    it('returns false when tracking is off even at zero stock', () => {
      const p = makeProduct({ stock: 0, trackInventory: false });
      expect(p.isOutOfStock).toBe(false);
    });
  });

  // ─── Margin ─────────────────────────────────────────────────
  describe('grossMargin', () => {
    it('calculates margin correctly (₹100 price, ₹60 cost = 40%)', () => {
      const p = makeProduct({ price: 100, costPrice: 60 });
      expect(p.grossMargin).toBe(40);
    });

    it('returns 100% when cost is zero', () => {
      const p = makeProduct({ price: 100, costPrice: 0 });
      expect(p.grossMargin).toBe(100);
    });

    it('returns 0% when price is zero', () => {
      const p = makeProduct({ price: 0, costPrice: 50 });
      expect(p.grossMargin).toBe(0);
    });
  });

  // ─── GST ────────────────────────────────────────────────────
  describe('GST calculations', () => {
    it('calculates unit GST (₹100 at 18% = ₹18)', () => {
      const p = makeProduct({ price: 100, gstPercent: 18 });
      expect(p.unitGst).toBe(18);
    });

    it('calculates price with GST (₹100 + ₹18 = ₹118)', () => {
      const p = makeProduct({ price: 100, gstPercent: 18 });
      expect(p.priceWithGst).toBe(118);
    });

    it('handles zero GST', () => {
      const p = makeProduct({ price: 100, gstPercent: 0 });
      expect(p.unitGst).toBe(0);
      expect(p.priceWithGst).toBe(100);
    });
  });

  // ─── canFulfill ─────────────────────────────────────────────
  describe('canFulfill', () => {
    it('returns true when stock is sufficient', () => {
      const p = makeProduct({ stock: 10 });
      expect(p.canFulfill(5)).toBe(true);
    });

    it('returns true when quantity equals stock', () => {
      const p = makeProduct({ stock: 10 });
      expect(p.canFulfill(10)).toBe(true);
    });

    it('returns false when quantity exceeds stock', () => {
      const p = makeProduct({ stock: 10 });
      expect(p.canFulfill(11)).toBe(false);
    });

    it('always returns true when tracking is off', () => {
      const p = makeProduct({ stock: 0, trackInventory: false });
      expect(p.canFulfill(100)).toBe(true);
    });

    it('always returns true for services', () => {
      const p = makeProduct({ stock: 0, productType: 'service' });
      expect(p.canFulfill(100)).toBe(true);
    });
  });

  // ─── deductStock ────────────────────────────────────────────
  describe('deductStock', () => {
    it('deducts stock correctly', () => {
      const p = makeProduct({ stock: 50 });
      p.deductStock(10);
      expect(p.stock).toBe(40);
    });

    it('throws on insufficient stock', () => {
      const p = makeProduct({ stock: 5 });
      expect(() => p.deductStock(10)).toThrow('Insufficient stock');
    });

    it('throws on zero quantity', () => {
      const p = makeProduct({ stock: 50 });
      expect(() => p.deductStock(0)).toThrow('Deduction quantity must be positive');
    });

    it('throws on negative quantity', () => {
      const p = makeProduct({ stock: 50 });
      expect(() => p.deductStock(-5)).toThrow('Deduction quantity must be positive');
    });

    it('allows deduction to exactly zero', () => {
      const p = makeProduct({ stock: 10 });
      p.deductStock(10);
      expect(p.stock).toBe(0);
    });
  });

  // ─── addStock ───────────────────────────────────────────────
  describe('addStock', () => {
    it('adds stock correctly', () => {
      const p = makeProduct({ stock: 10 });
      p.addStock(5);
      expect(p.stock).toBe(15);
    });

    it('throws on zero quantity', () => {
      const p = makeProduct({ stock: 10 });
      expect(() => p.addStock(0)).toThrow('Addition quantity must be positive');
    });

    it('throws on negative quantity', () => {
      const p = makeProduct({ stock: 10 });
      expect(() => p.addStock(-5)).toThrow('Addition quantity must be positive');
    });
  });
});
