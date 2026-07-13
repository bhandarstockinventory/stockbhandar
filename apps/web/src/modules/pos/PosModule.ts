import { createRetailModule } from '../../framework/ModuleSDK';
import { MonitorPlay } from 'lucide-react';
import { POSCatalogProjection } from '@app/sales';

export const posCatalogProjection = new POSCatalogProjection();

export const PosModule = createRetailModule({
  id: 'pos-module',
  name: 'POS',
  
  routes: [],

  navigation: [
    {
      id: 'nav-pos',
      label: 'POS',
      path: '/pos',
      icon: MonitorPlay,
      permission: 'pos:view'
    }
  ],

  projections: [posCatalogProjection],

  permissions: [
    'pos:view',
    'pos:checkout'
  ],

  shortcuts: [
    {
      id: 'pos-quick',
      key: 'F4',
      action: () => document.dispatchEvent(new CustomEvent('pos-checkout-trigger')),
      description: 'Quick Checkout',
      context: '/pos'
    }
  ],

  async init() {
    console.log('[PosModule] Initialized');
    const { eventBus, commandBus } = await import('@app/platform');
    const { db } = await import('../../db/database');
    
    // 1. Rehydrate POS Catalog Projection from Dexie
    const localProducts = await db.products.toArray();
    posCatalogProjection.loadInitialState(
      localProducts.map(p => ({
        id: String(p.id),
        name: p.name,
        price: (p.retailPrice as any)?.amount ? (p.retailPrice as any).amount / 10000 : 0,
        availableStock: p.stock || 0, // NOTE: Full rehydration would also calculate from inventory_movements, but sticking to basics for MVP UI
        barcode: p.barcodes?.[0]?.barcode
      }))
    );
    
    // Subscribe POS Catalog to Product and Inventory events
    eventBus.subscribe('CatalogProductCreated', (evt) => posCatalogProjection.handle(evt));
    eventBus.subscribe('CatalogProductUpdated', (evt) => posCatalogProjection.handle(evt));
    eventBus.subscribe('StockAdjusted', (evt) => posCatalogProjection.handle(evt));
    eventBus.subscribe('StockReceived', (evt) => posCatalogProjection.handle(evt));
    eventBus.subscribe('SaleCompleted', (evt) => posCatalogProjection.handle(evt));

    // Register Command Handlers
    const { 
      StartSaleHandler, AddItemToSaleHandler, 
      ApplyDiscountHandler, CompleteSaleHandler,
      ReceiptHandler 
    } = await import('@app/sales');

    const { DexieSaleRepository } = await import('../../db/repositories/DexieSaleRepository');
    const saleRepo = new DexieSaleRepository();

    commandBus.register('StartSale', new StartSaleHandler(saleRepo as any));
    commandBus.register('AddItemToSale', new AddItemToSaleHandler(saleRepo as any));
    commandBus.register('ApplyDiscount', new ApplyDiscountHandler(saleRepo as any));
    commandBus.register('CompleteSale', new CompleteSaleHandler(saleRepo as any));

    // Also wire the ReceiptHandler to listen to SaleCompleted
    const receiptHandler = new ReceiptHandler();
    eventBus.subscribe('SaleCompleted', (evt) => receiptHandler.handle(evt));
  }
});
