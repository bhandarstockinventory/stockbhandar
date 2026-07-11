import { describe, it, expect } from 'vitest';
import { StockMove, Location } from '../domain/StockMove';

const INTERNAL: Location = { id: 1, type: 'INTERNAL', name: 'Main Store' };
const SUPPLIER: Location = { id: 2, type: 'SUPPLIER', name: 'Supplier' };
const LOSS: Location = { id: 3, type: 'LOSS', name: 'Damaged/Loss' };
const CUSTOMER: Location = { id: 4, type: 'CUSTOMER', name: 'Customer' };
const WAREHOUSE: Location = { id: 5, type: 'INTERNAL', name: 'Warehouse' };

function makeMove(overrides: Partial<ConstructorParameters<typeof StockMove>[0]> = {}) {
  return new StockMove({
    productId: 1,
    businessId: 1,
    qty: 10,
    source: SUPPLIER,
    dest: INTERNAL,
    userId: 1,
    ...overrides,
  });
}

describe('StockMove Entity', () => {
  // ─── Construction Invariants ────────────────────────────────
  describe('invariants', () => {
    it('rejects zero quantity', () => {
      expect(() => makeMove({ qty: 0 })).toThrow('Move quantity must be positive');
    });

    it('rejects negative quantity', () => {
      expect(() => makeMove({ qty: -5 })).toThrow('Move quantity must be positive');
    });

    it('rejects same source and destination', () => {
      expect(() => makeMove({ source: INTERNAL, dest: INTERNAL })).toThrow(
        'Source and destination cannot be the same'
      );
    });

    it('accepts valid move', () => {
      const move = makeMove();
      expect(move.qty).toBe(10);
      expect(move.source).toBe(SUPPLIER);
      expect(move.dest).toBe(INTERNAL);
    });

    it('defaults reference to Manual Move', () => {
      const move = makeMove({ reference: undefined });
      expect(move.reference).toBe('Manual Move');
    });

    it('preserves custom reference', () => {
      const move = makeMove({ reference: 'Purchase Order #123' });
      expect(move.reference).toBe('Purchase Order #123');
    });
  });

  // ─── Stock Impact ───────────────────────────────────────────
  describe('stockImpact', () => {
    it('positive impact: SUPPLIER → INTERNAL', () => {
      const move = makeMove({ source: SUPPLIER, dest: INTERNAL });
      expect(move.stockImpact).toBe(10);
      expect(move.isInbound).toBe(true);
      expect(move.isOutbound).toBe(false);
      expect(move.isTransfer).toBe(false);
    });

    it('negative impact: INTERNAL → LOSS', () => {
      const move = makeMove({ source: INTERNAL, dest: LOSS });
      expect(move.stockImpact).toBe(-10);
      expect(move.isOutbound).toBe(true);
      expect(move.isInbound).toBe(false);
    });

    it('negative impact: INTERNAL → CUSTOMER', () => {
      const move = makeMove({ source: INTERNAL, dest: CUSTOMER });
      expect(move.stockImpact).toBe(-10);
      expect(move.isOutbound).toBe(true);
    });

    it('zero impact: INTERNAL → INTERNAL (warehouse transfer)', () => {
      const move = makeMove({ source: INTERNAL, dest: WAREHOUSE });
      expect(move.stockImpact).toBe(0);
      expect(move.isTransfer).toBe(true);
      expect(move.isInbound).toBe(false);
      expect(move.isOutbound).toBe(false);
    });

    it('zero impact: SUPPLIER → CUSTOMER (pass-through)', () => {
      const move = makeMove({ source: SUPPLIER, dest: CUSTOMER });
      expect(move.stockImpact).toBe(0);
      expect(move.isTransfer).toBe(true);
    });

    it('positive impact: CUSTOMER → INTERNAL (return)', () => {
      const move = makeMove({ source: CUSTOMER, dest: INTERNAL });
      expect(move.stockImpact).toBe(10);
      expect(move.isInbound).toBe(true);
    });
  });
});
