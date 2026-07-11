/**
 * Repository, Service & Event Bus Registry
 *
 * Single file that instantiates all repository classes, application
 * services, and the event bus with handlers. Controllers import from here.
 *
 * Adheres to: ADR-009 (Layered Architecture), ADR-007 (Event-Driven)
 */

const pool = require('./config/db');
const {
  PgProductRepository,
  PgSaleRepository,
  PgInventoryRepository,
  PgCustomerRepository,
  PgSessionRepository,
  PgDashboardRepository,
  PgSyncRepository,
} = require('@app/repositories');

const { InventoryService } = require('@app/inventory');
const { CheckoutService } = require('@app/sales');
const {
  InMemoryEventBus,
  EVENTS,
  createInventoryOnSaleCompleted,
  createCRMOnSaleCompleted,
} = require('@app/events');

// ─── Repositories ─────────────────────────────────────────────────────
const productRepo = new PgProductRepository(pool);
const saleRepo = new PgSaleRepository(pool);
const inventoryRepo = new PgInventoryRepository(pool);
const customerRepo = new PgCustomerRepository(pool);
const sessionRepo = new PgSessionRepository(pool);
const dashboardRepo = new PgDashboardRepository(pool);
const syncRepo = new PgSyncRepository(pool);

// ─── Event Bus ────────────────────────────────────────────────────────
const eventBus = new InMemoryEventBus();

// Subscribe domain handlers
eventBus.subscribe(
  EVENTS.SALE_COMPLETED,
  createInventoryOnSaleCompleted(inventoryRepo)
);
eventBus.subscribe(
  EVENTS.SALE_COMPLETED,
  createCRMOnSaleCompleted(customerRepo)
);

console.log('[EventBus] InMemoryEventBus initialized with 2 handlers for SaleCompleted');

// ─── Application Services ────────────────────────────────────────────
const inventoryService = new InventoryService(productRepo, inventoryRepo);
const checkoutService = new CheckoutService(productRepo, saleRepo, sessionRepo, eventBus);

module.exports = {
  // Repositories
  productRepo,
  saleRepo,
  inventoryRepo,
  customerRepo,
  sessionRepo,
  dashboardRepo,
  syncRepo,
  // Services
  inventoryService,
  checkoutService,
  // Event Bus (exposed for testing/debugging)
  eventBus,
};
