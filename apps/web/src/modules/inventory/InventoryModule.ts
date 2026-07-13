import { RetailModule } from "../../framework/ModuleContract";
import { Package, Plus, Search } from 'lucide-react';
import { productProjection } from './projections';

export const InventoryModule: RetailModule = {
  id: 'inventory-module',
  name: 'Inventory',
  version: '1.0.0',
  dependencies: [], // Core module

  routes: [],
  
  navigation: [
    {
      id: 'nav-inventory',
      label: 'Inventory',
      path: '/inventory',
      icon: Package
    }
  ],

  shortcuts: [
    {
      id: 'inventory-add-product',
      key: 'n',
      action: () => {
        // Broadcast an event to open the drawer
        document.dispatchEvent(new CustomEvent('open-product-drawer'));
      },
      description: 'Add new product',
      context: '/inventory'
    }
  ],

  commandPalette: [
    {
      id: 'cmd-add-product',
      title: 'Add New Product',
      action: () => document.dispatchEvent(new CustomEvent('open-product-drawer')),
      shortcutHint: 'N'
    }
  ],

  projections: [productProjection],

  // Provide robust search results that expose actions
  searchProviders: [
    {
      id: 'product-search',
      search: async (query: string) => {
        const all = productProjection.getAll();
        return all
          .filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.sku?.includes(query))
          .map(p => ({
            id: p.productId,
            title: p.name,
            subtitle: `SKU: ${p.sku} | Stock: ${p.availableStock}`,
            icon: Package,
            actions: [
              { label: 'Edit Product', action: () => document.dispatchEvent(new CustomEvent('open-product-drawer', { detail: { productId: p.productId } })) },
              { label: 'Adjust Stock', action: () => document.dispatchEvent(new CustomEvent('open-adjust-stock', { detail: { productId: p.productId } })) }
            ]
          }));
      }
    }
  ],

  async init() {
    console.log('[InventoryModule] Initialized');
    const { commandBus, eventBus } = await import('@app/platform');
    const { DexieProductRepository } = await import('../../db/repositories/DexieProductRepository');
    const { DexieInventoryRepository } = await import('../../db/repositories/DexieInventoryRepository');
    const { CreateProduct, ReceiveStock, UpdateProduct, AdjustStock } = await import('@app/inventory');

    const productRepo = new DexieProductRepository();
    const inventoryRepo = new DexieInventoryRepository();

    const { db } = await import('../../db/database');
    const localProducts = await db.products.toArray();
    
    // Calculate stock from movements (simplified for MVP UI)
    const localMovements = await db.inventory_movements.toArray();
    
    productProjection.loadInitialState(
      localProducts.map(p => {
        const moves = localMovements.filter(m => m.productId === p.id);
        let stock = 0;
        for (const m of moves) {
          if (['IN', 'RECEIPT', 'RETURN'].includes(m.type)) stock += m.quantity;
          else stock -= m.quantity;
        }

        let status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' = 'OUT_OF_STOCK';
        if (stock > 10) status = 'IN_STOCK';
        else if (stock > 0) status = 'LOW_STOCK';

        return {
          productId: String(p.id),
          name: p.name,
          sku: p.sku || '',
          barcode: p.barcodes?.[0]?.barcode || '',
          brand: p.brandId ? String(p.brandId) : undefined,
          category: p.categoryId ? String(p.categoryId) : undefined,
          availableStock: stock,
          reservedStock: 0,
          totalStock: stock,
          status
        };
      })
    );

    // The platform eventBus uses `{ type, payload }`, while UseCases might use `publish(type, payload)`
    const eventBusAdapter = {
      publish: async (type: string, payload: any) => {
        await eventBus.publish({ type, payload } as any);
      }
    };

    commandBus.register('CreateProduct', {
      execute: async (cmd: any) => {
        const useCase = new CreateProduct(productRepo, eventBusAdapter as any);
        return await useCase.execute({
          businessId: 1,
          userId: 1,
          ...cmd.payload
        });
      }
    });

    commandBus.register('ReceiveStock', {
      execute: async (cmd: any) => {
        const useCase = new ReceiveStock(inventoryRepo, productRepo, eventBusAdapter as any);
        return await useCase.execute(cmd.payload);
      }
    });

    commandBus.register('UpdateProduct', {
      execute: async (cmd: any) => {
        const useCase = new UpdateProduct(productRepo, eventBusAdapter as any);
        return await useCase.execute({
          businessId: 1,
          productId: cmd.payload.productId,
          ...cmd.payload.updates
        });
      }
    });

    commandBus.register('AdjustStock', {
      execute: async (cmd: any) => {
        const useCase = new AdjustStock(inventoryRepo, productRepo, eventBusAdapter as any);
        return await useCase.execute({
          businessId: 1,
          userId: 1,
          ...cmd.payload
        });
      }
    });
  }
};
