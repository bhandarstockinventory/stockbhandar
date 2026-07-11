import fp from 'fastify-plugin';
import {
  PgProductRepository,
  PgSaleRepository,
  PgInventoryRepository,
  PgCustomerRepository,
  PgSessionRepository,
  PgDashboardRepository,
  PgSyncRepository
} from '@app/repositories';
import { InventoryService } from '@app/inventory';
import { CheckoutService } from '@app/sales';
import {
  InMemoryEventBus,
  EVENTS,
  createInventoryOnSaleCompleted,
  createCRMOnSaleCompleted,
} from '@app/events';

declare module 'fastify' {
  interface FastifyInstance {
    registry: {
      productRepo: PgProductRepository;
      saleRepo: PgSaleRepository;
      inventoryRepo: PgInventoryRepository;
      customerRepo: PgCustomerRepository;
      sessionRepo: PgSessionRepository;
      dashboardRepo: PgDashboardRepository;
      syncRepo: PgSyncRepository;
      inventoryService: InventoryService;
      checkoutService: CheckoutService;
      eventBus: InMemoryEventBus;
    };
  }
}

export default fp(async (fastify, opts) => {
  if (!fastify.dbPool) {
    throw new Error('Database pool not initialized. Register db plugin first.');
  }

  // 1. Repositories
  const productRepo = new PgProductRepository(fastify.dbPool);
  const saleRepo = new PgSaleRepository(fastify.dbPool);
  const inventoryRepo = new PgInventoryRepository(fastify.dbPool);
  const customerRepo = new PgCustomerRepository(fastify.dbPool);
  const sessionRepo = new PgSessionRepository(fastify.dbPool);
  const dashboardRepo = new PgDashboardRepository(fastify.dbPool);
  const syncRepo = new PgSyncRepository(fastify.dbPool);

  // 2. Event Bus
  const eventBus = new InMemoryEventBus();
  eventBus.subscribe(EVENTS.SALE_COMPLETED, createInventoryOnSaleCompleted(inventoryRepo));
  eventBus.subscribe(EVENTS.SALE_COMPLETED, createCRMOnSaleCompleted(customerRepo));

  // 3. Services
  const inventoryService = new InventoryService(productRepo, inventoryRepo);
  const checkoutService = new CheckoutService(productRepo, saleRepo, sessionRepo, eventBus);

  fastify.decorate('registry', {
    productRepo,
    saleRepo,
    inventoryRepo,
    customerRepo,
    sessionRepo,
    dashboardRepo,
    syncRepo,
    inventoryService,
    checkoutService,
    eventBus
  });

  fastify.log.info('[Registry] Domain Repositories and Services initialized');
});
