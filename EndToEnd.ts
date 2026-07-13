import { commandBus, eventBus } from '@app/platform';
import { CreateProduct } from '@app/inventory';
import { StartSaleHandler, AddItemToSaleHandler, CompleteSaleHandler, ReceiptHandler, POSCatalogProjection, SalesSummaryProjection } from '@app/sales';
import { ReceiveStock } from '@app/inventory/src/use-cases/ReceiveStock';
import assert from 'assert';

async function runEndToEnd() {
  console.log('--- STARTING E2E SMOKE TEST ---');

  // 1. Setup In-Memory Environment
  const memorySales = new Map<string, any>();
  const dummySaleRepo = {
    async findById(id: string) { return memorySales.get(id) || null; },
    async save(sale: any) { 
      memorySales.set(sale.id, sale); 
      for (const e of sale.getDomainEvents()) eventBus.publish(e);
      sale.clearDomainEvents();
    }
  };

  const memoryProducts = new Map<string, any>();
  const memoryStock = new Map<string, any>();
  const dummyProductRepo = {
    async save(product: any) {
      const state = product.getState();
      if (!state.id) {
        state.id = crypto.randomUUID();
        product.state = state;
      }
      memoryProducts.set(state.id, product);
      return product;
    },
    async findById(id: string) { return memoryProducts.get(id) || null; }
  };
  const dummyInventoryRepo = {
    async recordMovement(movement: any) {
      memoryStock.set(movement.id, movement);
    },
    async getByProductAndLocation(productId: string, locId: string) { return null; }
  };

  // Wire up Projections
  const posCatalog = new POSCatalogProjection();
  const salesSummary = new SalesSummaryProjection();
  eventBus.subscribe('ProductCreated', async (e) => posCatalog.handle(e));
  eventBus.subscribe('StockReceived', async (e) => posCatalog.handle(e));
  eventBus.subscribe('SaleCompleted', async (e) => {
    posCatalog.handle(e);
    salesSummary.handle(e);
  });

  // Inventory uses a 2-argument publish(type, payload), but platform uses 1-argument publish({type, payload}).
  // So we create an adapter for the inventory usecases.
  const inventoryEventBusAdapter = {
    publish: async (type: string, payload: any) => {
      await eventBus.publish({ type, payload } as any);
    }
  };

  // Wire up CommandBus
  commandBus.register('CreateProduct', { execute: (cmd: any) => new CreateProduct(dummyProductRepo as any, inventoryEventBusAdapter as any).execute(cmd.payload) });
  commandBus.register('ReceiveStock', { execute: (cmd: any) => new ReceiveStock(dummyInventoryRepo as any, dummyProductRepo as any, inventoryEventBusAdapter as any).execute(cmd.payload) });
  commandBus.register('StartSale', new StartSaleHandler(dummySaleRepo));
  commandBus.register('AddItemToSale', new AddItemToSaleHandler(dummySaleRepo));
  commandBus.register('CompleteSale', new CompleteSaleHandler(dummySaleRepo));

  // Wire Receipt Handler
  const receiptHandler = new ReceiptHandler();
  eventBus.subscribe('SaleCompleted', async (e) => receiptHandler.handle(e));

  try {
    // STEP 1: Create Product
    console.log('1. Creating Product...');
    const createProductRes = await commandBus.execute({
      type: 'CreateProduct',
      payload: { 
        businessId: 1, 
        userId: 1, 
        name: 'Test Product', 
        barcodes: [{ barcode: '123456789', type: 'EAN', isPrimary: true }],
        prices: [{ priceListId: 1, price: 100 }] 
      }
    });
    const productId = createProductRes.id;
    assert(productId, 'Product ID should be returned');

    // STEP 2: Add Stock
    console.log('2. Adding Stock...');
    await commandBus.execute({
      type: 'ReceiveStock',
      payload: { businessId: 1, userId: 1, productId, locationId: 1, quantity: 50, reason: 'Initial load' }
    });

    // STEP 3: Search Product
    console.log('3. Verifying POS Catalog...');
    console.log('POS Catalog contains:', posCatalog.getAll());
    const searchResults = posCatalog.search('123456789');
    assert(searchResults.length === 1, 'Product should be found by barcode');
    assert(searchResults[0].availableStock === 50, 'Stock should be 50');

    // STEP 4: Create Sale
    console.log('4. Starting Sale...');
    const saleId = await commandBus.execute({ type: 'StartSale', payload: { terminalId: 'T1', userId: 'U1' } });
    assert(saleId, 'Sale ID should be generated');

    // STEP 5: Add Item to Sale
    console.log('5. Adding Item to Sale...');
    const saleState = await commandBus.execute({
      type: 'AddItemToSale',
      payload: { saleId, productId, quantity: 2, price: 100 }
    });
    assert(saleState.items.length === 1, 'Cart should have 1 item line');
    assert(saleState.totals.grandTotal.amount === 200, 'Grand total should be 200');

    // STEP 6: Complete Sale
    console.log('6. Completing Sale...');
    await commandBus.execute({
      type: 'CompleteSale',
      payload: { saleId, payments: [{ method: 'Cash', amount: 200, timestamp: Date.now(), id: 'P1' }] }
    });

    // STEP 7: Verify Projections & Inventory
    console.log('7. Verifying Projections...');
    const summary = salesSummary.getSummary();
    assert(summary.todaysOrders === 1, 'Today orders should be 1');
    assert(summary.todaysSales === 200, 'Today sales should be 200');

    const updatedProduct = posCatalog.getById(productId);
    console.log('Final product state in POS catalog:', updatedProduct);
    assert(updatedProduct?.availableStock === 48, `Stock should be 48, got ${updatedProduct?.availableStock}`);

    console.log('✅ ALL TESTS PASSED!');
  } catch (err) {
    console.error('❌ TEST FAILED:', err);
    process.exit(1);
  }
}

runEndToEnd();
