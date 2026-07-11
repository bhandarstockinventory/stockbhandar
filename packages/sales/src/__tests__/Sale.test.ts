import { describe, it, expect } from 'vitest';
import { Sale } from '../domain/Sale';
import { SaleItem } from '../domain/SaleItem';

function makeItem(overrides: Partial<ConstructorParameters<typeof SaleItem>[0]> = {}) {
  return new SaleItem({
    productId: 1,
    productName: 'Test Product',
    quantity: 1,
    unitPrice: 100,
    gstPercent: 18,
    costPrice: 60,
    ...overrides,
  });
}

describe('Sale Entity', () => {
  // ─── Construction ───────────────────────────────────────────
  describe('construction', () => {
    it('creates a valid cash sale', () => {
      const sale = new Sale({ items: [makeItem()] });
      expect(sale.paymentType).toBe('cash');
      expect(sale.status).toBe('PAID');
      expect(sale.isCredit).toBe(false);
    });

    it('rejects empty items', () => {
      expect(() => new Sale({ items: [] })).toThrow('Sale must have at least one item');
    });

    it('rejects credit sale without customer', () => {
      expect(() => new Sale({
        items: [makeItem()],
        paymentType: 'Customer Account',
      })).toThrow('Customer is required for credit sales');
    });

    it('allows credit sale with customer', () => {
      const sale = new Sale({
        items: [makeItem()],
        paymentType: 'Customer Account',
        customerId: 5,
      });
      expect(sale.status).toBe('CREDIT');
      expect(sale.isCredit).toBe(true);
      expect(sale.customerId).toBe(5);
    });

    it('rejects negative discount', () => {
      expect(() => new Sale({
        items: [makeItem()],
        discountAmount: -10,
      })).toThrow('Discount cannot be negative');
    });

    it('rejects discount exceeding subtotal', () => {
      expect(() => new Sale({
        items: [makeItem({ unitPrice: 100, quantity: 1 })],
        discountAmount: 200,
      })).toThrow('Discount cannot exceed subtotal');
    });

    it('allows discount equal to subtotal (100% off)', () => {
      const sale = new Sale({
        items: [makeItem({ unitPrice: 100, quantity: 1 })],
        discountAmount: 100,
      });
      expect(sale.discountAmount).toBe(100);
    });
  });

  // ─── Calculations ───────────────────────────────────────────
  describe('calculations', () => {
    it('calculates subtotal for multiple items', () => {
      const sale = new Sale({
        items: [
          makeItem({ unitPrice: 100, quantity: 2 }), // 200
          makeItem({ productId: 2, unitPrice: 50, quantity: 3 }), // 150
        ],
      });
      expect(sale.subtotal).toBe(350);
    });

    it('calculates totalGst', () => {
      const sale = new Sale({
        items: [
          makeItem({ unitPrice: 100, quantity: 1, gstPercent: 18 }), // GST = 18
          makeItem({ productId: 2, unitPrice: 200, quantity: 1, gstPercent: 12 }), // GST = 24
        ],
      });
      expect(sale.totalGst).toBe(42);
    });

    it('calculates total (subtotal + GST - discount)', () => {
      const sale = new Sale({
        items: [
          makeItem({ unitPrice: 100, quantity: 2, gstPercent: 18 }), // sub=200, gst=36
        ],
        discountAmount: 20,
      });
      // 200 + 36 - 20 = 216
      expect(sale.total).toBe(216);
    });

    it('calculates totalCost', () => {
      const sale = new Sale({
        items: [
          makeItem({ costPrice: 60, quantity: 3 }), // 180
          makeItem({ productId: 2, costPrice: 40, quantity: 2 }), // 80
        ],
      });
      expect(sale.totalCost).toBe(260);
    });

    it('calculates totalProfit', () => {
      const sale = new Sale({
        items: [
          makeItem({ unitPrice: 100, costPrice: 60, quantity: 2 }), // revenue=200, cost=120
        ],
        discountAmount: 10,
      });
      // profit = 200 - 120 - 10 = 70
      expect(sale.totalProfit).toBe(70);
    });

    it('counts total items (sum of quantities)', () => {
      const sale = new Sale({
        items: [
          makeItem({ quantity: 3 }),
          makeItem({ productId: 2, quantity: 5 }),
        ],
      });
      expect(sale.itemCount).toBe(8);
    });

    it('counts unique lines', () => {
      const sale = new Sale({
        items: [makeItem(), makeItem({ productId: 2 }), makeItem({ productId: 3 })],
      });
      expect(sale.lineCount).toBe(3);
    });
  });

  // ─── Status ─────────────────────────────────────────────────
  describe('status', () => {
    it('PAID for cash', () => {
      const sale = new Sale({ items: [makeItem()], paymentType: 'cash' });
      expect(sale.status).toBe('PAID');
    });

    it('PAID for card', () => {
      const sale = new Sale({ items: [makeItem()], paymentType: 'card' });
      expect(sale.status).toBe('PAID');
    });

    it('PAID for upi', () => {
      const sale = new Sale({ items: [makeItem()], paymentType: 'upi' });
      expect(sale.status).toBe('PAID');
    });

    it('CREDIT for Customer Account', () => {
      const sale = new Sale({
        items: [makeItem()],
        paymentType: 'Customer Account',
        customerId: 1,
      });
      expect(sale.status).toBe('CREDIT');
    });

    it('affectsCustomerDue true for credit sale', () => {
      const sale = new Sale({
        items: [makeItem()],
        paymentType: 'Customer Account',
        customerId: 1,
      });
      expect(sale.affectsCustomerDue).toBe(true);
    });

    it('affectsCustomerDue false for cash sale', () => {
      const sale = new Sale({ items: [makeItem()], paymentType: 'cash' });
      expect(sale.affectsCustomerDue).toBe(false);
    });
  });
});
