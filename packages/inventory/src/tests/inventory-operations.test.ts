import { describe, it, expect } from 'vitest';
import { 
  Quantity, 
  InMemoryUnitOfWork, 
  MockClock, 
  InMemoryEventStore, 
  InMemoryOutbox 
} from '@app/platform';
import { Money } from '@app/shared';
import { 
  WeightedAverageCostingPolicy, 
  PostInventoryMovementHandler, 
  InMemoryStockItemRepository, 
  InMemoryInventoryLedgerRepository, 
  StockDimensions, 
  StockMovementDocument, 
  PostingDecision 
} from '../index';

describe('Inventory Operations (Step 6B) Certification', () => {

  it('Scenario 1: Weighted Average Costing Policy Calculations', () => {
    const policy = new WeightedAverageCostingPolicy();

    // 1. Initial Receive: 10 items at 100 INR
    const cost1 = policy.calculateRunningCost(
      new Quantity(0, 'pcs', 0),
      Money.fromDecimal(0, 'INR'),
      new Quantity(10, 'pcs', 0),
      Money.fromDecimal(100, 'INR')
    );
    expect(cost1.amount).toBe(1000000); // 100 INR in cents

    // 2. Next Receive: Add 20 items at 130 INR
    const cost2 = policy.calculateRunningCost(
      new Quantity(10, 'pcs', 0),
      Money.fromDecimal(100, 'INR'),
      new Quantity(20, 'pcs', 0),
      Money.fromDecimal(130, 'INR')
    );
    // WAC = (10 * 100 + 20 * 130) / 30 = (1000 + 2600) / 30 = 3600 / 30 = 120 INR
    expect(cost2.amount).toBe(1200000); // 120 INR in cents
  });

  it('Scenario 2: Decoupled Stock Posting (PostInventoryMovementHandler)', async () => {
    const eventStore = new InMemoryEventStore();
    const outbox = new InMemoryOutbox();
    const stockRepo = new InMemoryStockItemRepository(eventStore, outbox);
    const ledgerRepo = new InMemoryInventoryLedgerRepository();
    const costingPolicy = new WeightedAverageCostingPolicy();
    const clock = new MockClock(new Date('2026-07-14T00:00:00Z'));
    const uow = new InMemoryUnitOfWork(eventStore, outbox);

    // Setup mock CostBasisProvider and PostingPolicy
    const costBasisProvider = {
      getCurrentCost: async (productId: string, dimensions: StockDimensions) => Money.fromDecimal(100, 'INR')
    };

    const postingPolicy = {
      evaluate: async (document: StockMovementDocument): Promise<PostingDecision> => ({
        canPost: true,
        reason: null
      })
    };

    const handler = new PostInventoryMovementHandler(
      stockRepo,
      ledgerRepo,
      costingPolicy,
      costBasisProvider,
      postingPolicy,
      clock,
      uow
    );

    const tenantId = 'tenant-1';
    const businessId = 'business-1';
    const productId = 'prod-1';
    const locationId = 'loc-godown-1';

    // 1. Post Inbound Receipt (RECEIVE 50 units)
    await handler.handle({
      documentId: 'doc-rcv-1',
      tenantId,
      businessId,
      documentNumber: 'MOV-000001',
      originContext: 'PROCUREMENT',
      originDocType: 'GRN',
      originDocId: 'grn-1',
      performedBy: 'user-1',
      notes: 'Purchase Receipt',
      items: [{
        productId,
        quantity: 50,
        unitCost: 100,
        movementType: 'RECEIPT',
        locationId
      }]
    });

    const dims = new StockDimensions(locationId);
    const stockItem1 = await stockRepo.findByProductAndDimensions(productId, dims);
    expect(stockItem1).not.toBeNull();
    expect(stockItem1?.quantity().amount).toBe(50);

    // 2. Post Outbound Issue (ISSUE 15 units)
    await handler.handle({
      documentId: 'doc-iss-1',
      tenantId,
      businessId,
      documentNumber: 'MOV-000002',
      originContext: 'SALES',
      originDocType: 'INVOICE',
      originDocId: 'inv-1',
      performedBy: 'user-1',
      notes: 'POS Sale Checkout',
      items: [{
        productId,
        quantity: 15,
        unitCost: 0,
        movementType: 'ISSUE',
        locationId
      }]
    });

    const stockItem2 = await stockRepo.findByProductAndDimensions(productId, dims);
    expect(stockItem2?.quantity().amount).toBe(35); // 50 - 15 = 35

    // Verify ledger entries
    const ledgerLogs = await ledgerRepo.findLedgerEntries(tenantId, productId);
    expect(ledgerLogs.length).toBe(2);
    expect(ledgerLogs[0].movementType()).toBe('RECEIPT');
    expect(ledgerLogs[1].movementType()).toBe('ISSUE');
  });

  it('Scenario 3: Posting Policy blocks document validation', async () => {
    const eventStore = new InMemoryEventStore();
    const outbox = new InMemoryOutbox();
    const stockRepo = new InMemoryStockItemRepository(eventStore, outbox);
    const ledgerRepo = new InMemoryInventoryLedgerRepository();
    const costingPolicy = new WeightedAverageCostingPolicy();
    const clock = new MockClock(new Date('2026-07-14T00:00:00Z'));
    const uow = new InMemoryUnitOfWork(eventStore, outbox);

    const costBasisProvider = {
      getCurrentCost: async (productId: string, dimensions: StockDimensions) => Money.fromDecimal(100, 'INR')
    };

    // Posting policy blocks the document
    const postingPolicy = {
      evaluate: async (document: StockMovementDocument): Promise<PostingDecision> => ({
        canPost: false,
        reason: 'Warehouse is closed for stock take.'
      })
    };

    const handler = new PostInventoryMovementHandler(
      stockRepo,
      ledgerRepo,
      costingPolicy,
      costBasisProvider,
      postingPolicy,
      clock,
      uow
    );

    await expect(
      handler.handle({
        documentId: 'doc-rcv-1',
        tenantId: 'tenant-1',
        businessId: 'business-1',
        documentNumber: 'MOV-000001',
        originContext: 'PROCUREMENT',
        originDocType: 'GRN',
        originDocId: 'grn-1',
        performedBy: 'user-1',
        items: [{
          productId: 'prod-1',
          quantity: 10,
          unitCost: 100,
          movementType: 'RECEIPT',
          locationId: 'loc-1'
        }]
      })
    ).rejects.toThrow('Posting blocked: Warehouse is closed for stock take.');
  });
});
