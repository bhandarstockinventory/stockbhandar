import { describe, it, expect } from 'vitest';
import { Quantity } from '@app/platform';
import { Money } from '@app/shared';
import { 
  StockDimensions, 
  StockItem, 
  Reservation, 
  InventoryLedgerEntry, 
  NegativeStockPolicy, 
  InventoryAvailabilityService, 
  InMemoryStockItemRepository, 
  InMemoryReservationRepository, 
  InMemoryInventoryLedgerRepository 
} from '../index';

describe('Inventory Core (Step 6A) Certification', () => {

  async function setup() {
    const stockItemRepo = new InMemoryStockItemRepository();
    const reservationRepo = new InMemoryReservationRepository();
    const ledgerRepo = new InMemoryInventoryLedgerRepository();
    const availabilityService = new InventoryAvailabilityService(stockItemRepo, reservationRepo);

    return {
      stockItemRepo,
      reservationRepo,
      ledgerRepo,
      availabilityService
    };
  }

  it('Scenario 1: Availability calculations and expired reservations handling', async () => {
    const { stockItemRepo, reservationRepo, availabilityService } = await setup();
    const now = Date.now();
    const tenantId = 'tenant-1';
    const productId = 'prod-1';
    
    const dimensions = new StockDimensions('location-godown-1', 'batch-abc', null, 'AVAILABLE');
    const stockItem = StockItem.create('stock-item-1', tenantId, productId, dimensions, 'pcs', 0, now);
    
    // Set physical stock to 100
    stockItem.adjustStock(
      new Quantity(100, 'pcs', 0),
      { decision: 'ALLOWED', message: '', overrideRequired: false, auditRequired: false, projectedQuantity: new Quantity(100, 'pcs', 0) },
      now
    );
    await stockItemRepo.save(stockItem);

    // Apply Active Reservation of 20
    const activeRes = Reservation.create(
      'res-1',
      tenantId,
      'doc-sale-1',
      stockItem.id,
      new Quantity(20, 'pcs', 0),
      null,
      now
    );
    await reservationRepo.save(activeRes);

    // Apply Expired Reservation of 15 (expired 10 minutes ago)
    const expiredRes = Reservation.create(
      'res-2',
      tenantId,
      'doc-sale-2',
      stockItem.id,
      new Quantity(15, 'pcs', 0),
      now - 600000,
      now
    );
    await reservationRepo.save(expiredRes);

    // Verify availability
    const physical = await availabilityService.getPhysicalQuantity(stockItem.id);
    const reserved = await availabilityService.getReservedQuantity(stockItem.id, now);
    const available = await availabilityService.getAvailableQuantity(stockItem.id, now);

    expect(physical.amount).toBe(100);
    expect(reserved.amount).toBe(20); // The 15 pcs reservation is expired and must be ignored
    expect(available.amount).toBe(80); // 100 - 20 = 80
  });

  it('Scenario 2: Immutable ledger entries verification', async () => {
    const { ledgerRepo } = await setup();
    const now = Date.now();
    const dimensions = new StockDimensions('loc-1');

    const entry = new InventoryLedgerEntry('entry-uuid', {
      id: 'entry-uuid',
      tenantId: 'tenant-1',
      productId: 'prod-1',
      dimensions,
      quantity: new Quantity(50, 'pcs', 0),
      unitCost: Money.fromDecimal(120, 'INR'),
      runningCost: Money.fromDecimal(120, 'INR'),
      movementType: 'RECEIPT',
      documentReference: 'doc-rcv-1',
      reason: 'Standard receive',
      occurredAt: now
    });

    await ledgerRepo.save(entry);

    // Attempting to overwrite or save with same ID on immutable ledger must fail
    await expect(ledgerRepo.save(entry)).rejects.toThrow();
  });

  it('Scenario 3: Negative Stock Policy Decision Tree', () => {
    const current = new Quantity(10, 'pcs', 0);
    const change = new Quantity(-15, 'pcs', 0);

    // 1. Settings allow negative stock
    const evaluation1 = NegativeStockPolicy.evaluate(current, change, { allowNegativeStock: true });
    expect(evaluation1.decision).toBe('WARNING');
    expect(evaluation1.auditRequired).toBe(true);
    expect(evaluation1.overrideRequired).toBe(false);
    expect(evaluation1.projectedQuantity.amount).toBe(-5);

    // 2. Settings block negative stock
    const evaluation2 = NegativeStockPolicy.evaluate(current, change, { allowNegativeStock: false });
    expect(evaluation2.decision).toBe('BLOCKED');
    expect(evaluation2.overrideRequired).toBe(true);
    expect(evaluation2.auditRequired).toBe(false);
  });

  it('Scenario 4: Reservation status transitions and EXPIRED timeout status', () => {
    const now = Date.now();
    const res = Reservation.create(
      'res-1',
      'tenant-1',
      'doc-1',
      'stock-item-1',
      new Quantity(10, 'pcs', 0),
      now + 300000,
      now
    );

    expect(res.status()).toBe('ACTIVE');

    // 1. Check expiration check
    expect(res.isExpired(now + 600000)).toBe(true);

    // 2. Expire reservation
    res.expire();
    expect(res.status()).toBe('EXPIRED');

    // Attempt to cancel an expired reservation must throw
    expect(() => res.cancel()).toThrow();
  });

  it('Scenario 5: Optimistic Concurrency check on StockItem save', async () => {
    const { stockItemRepo } = await setup();
    const now = Date.now();
    const dimensions = new StockDimensions('loc-1');
    const stockItem = StockItem.create('stock-item-1', 'tenant-1', 'prod-1', dimensions, 'pcs', 0, now);

    await stockItemRepo.save(stockItem); // version is 1

    // Attempting to save with wrong expected version must fail
    await expect(stockItemRepo.save(stockItem, 2)).rejects.toThrow('ConcurrencyException');
  });
});
