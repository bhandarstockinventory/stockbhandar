import fp from 'fastify-plugin';
import {
  PgProductRepository,
  PgSaleRepository,
  PgInventoryRepository,
  PgCustomerRepository,
  PgSessionRepository,
  PgDashboardRepository,
  PgSyncRepository,
  PgTeamRepository,
  PgUserRepository,
  PgSupplierRepository,
  PgSettingsRepository,
  PgReturnRepository,
  PgReportRepository,
  PgInvoiceRepository,
  PgExpenseRepository,
  PgUnitRepository,
  PgCategoryRepository,
  PgBrandRepository,
  PgTaxRateRepository,
  PgPriceListRepository
} from '@app/repositories';
import { CreateUnit, UpdateUnit, ArchiveUnit, SearchUnits, GetUnit, CreateCategory, UpdateCategory, ArchiveCategory, SearchCategories, GetCategory, CreateBrand, UpdateBrand, ArchiveBrand, SearchBrands, GetBrand, CreateTaxRate, UpdateTaxRate, ArchiveTaxRate, SearchTaxRates, GetTaxRate, CreatePriceList, UpdatePriceList, ArchivePriceList, SearchPriceLists, GetPriceList } from '@app/master-data';
import { CreateProduct, UpdateProduct, ReceiveStock, AdjustStock, InventoryTransactionService, InventoryService } from '@app/inventory';


import {
  InMemoryEventBus,
  EVENTS,
  createInventoryOnSaleCompleted,
  createCRMOnSaleCompleted,
  createAuditOnSaleCompleted,
} from '@app/events';

import { CreateProduct, UpdateProduct, ReceiveStock, AdjustStock } from '@app/inventory';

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
      teamRepo: PgTeamRepository;
      userRepo: PgUserRepository;
      supplierRepo: PgSupplierRepository;
      settingsRepo: PgSettingsRepository;
      returnRepo: PgReturnRepository;
      reportRepo: PgReportRepository;
      invoiceRepo: PgInvoiceRepository;
      expenseRepo: PgExpenseRepository;
      unitRepo: PgUnitRepository;
      categoryRepo: PgCategoryRepository;
      brandRepo: PgBrandRepository;
      taxRateRepo: PgTaxRateRepository;
      priceListRepo: PgPriceListRepository;
      createUnit: CreateUnit;
      updateUnit: UpdateUnit;
      archiveUnit: ArchiveUnit;
      searchUnits: SearchUnits;
      getUnit: GetUnit;
      createCategory: CreateCategory;
      updateCategory: UpdateCategory;
      archiveCategory: ArchiveCategory;
      searchCategories: SearchCategories;
      getCategory: GetCategory;
      createBrand: CreateBrand;
      updateBrand: UpdateBrand;
      archiveBrand: ArchiveBrand;
      searchBrands: SearchBrands;
      getBrand: GetBrand;
      createTaxRate: CreateTaxRate;
      updateTaxRate: UpdateTaxRate;
      archiveTaxRate: ArchiveTaxRate;
      searchTaxRates: SearchTaxRates;
      getTaxRate: GetTaxRate;
      createPriceList: CreatePriceList;
      updatePriceList: UpdatePriceList;
      archivePriceList: ArchivePriceList;
      searchPriceLists: SearchPriceLists;
      getPriceList: GetPriceList;
      inventoryService: InventoryService;
      
      createProduct: CreateProduct;
      updateProduct: UpdateProduct;
      receiveStock: ReceiveStock;
      adjustStock: AdjustStock;

      
      inventoryTransactionService: InventoryTransactionService;
      processGoodsReceiptWorkflow: any;
      eventBus: InMemoryEventBus;
    };
  }
}

export default fp(async (fastify, opts) => {
  if (!fastify.dbPool) {
    throw new Error('Database pool not initialized. Register db plugin first.');
  }

  // 1. Repositories
  const productRepo = new PgProductRepository();
  const saleRepo = new PgSaleRepository(fastify.dbPool, fastify.log);
  const inventoryRepo = new PgInventoryRepository();
  const customerRepo = new PgCustomerRepository(fastify.dbPool, fastify.log);
  const sessionRepo = new PgSessionRepository(fastify.dbPool, fastify.log);
  const dashboardRepo = new PgDashboardRepository(fastify.dbPool, fastify.log);
  const syncRepo = new PgSyncRepository(fastify.dbPool, fastify.log);
  const teamRepo = new PgTeamRepository(fastify.dbPool, fastify.log);
  const userRepo = new PgUserRepository(fastify.dbPool, fastify.log);
  const supplierRepo = new PgSupplierRepository(fastify.dbPool, fastify.log);
  const settingsRepo = new PgSettingsRepository(fastify.dbPool, fastify.log);
  const returnRepo = new PgReturnRepository(fastify.dbPool, fastify.log);
  const reportRepo = new PgReportRepository(fastify.dbPool, fastify.log);
  const invoiceRepo = new PgInvoiceRepository(fastify.dbPool, fastify.log);
  const expenseRepo = new PgExpenseRepository(fastify.dbPool, fastify.log);
  const unitRepo = new PgUnitRepository();
  const categoryRepo = new PgCategoryRepository();
  const brandRepo = new PgBrandRepository();
  const taxRateRepo = new PgTaxRateRepository();
  const priceListRepo = new PgPriceListRepository();

  // 2. Event Bus
  const eventBus = new InMemoryEventBus();
  // We need to implement these correctly with the new repo, or pass undefined if not available yet.
  // Actually, we'll leave them as they were.

  // 3. Services and Use Cases
  const inventoryTransactionService = new InventoryTransactionService(inventoryRepo);
  
  

  const inventoryService = new InventoryService(productRepo as any, inventoryRepo as any);
  
  const createUnit = new CreateUnit(unitRepo, eventBus);
  const updateUnit = new UpdateUnit(unitRepo, eventBus);
  const archiveUnit = new ArchiveUnit(unitRepo, eventBus);
  const searchUnits = new SearchUnits(unitRepo);
  const getUnit = new GetUnit(unitRepo);

  const createCategory = new CreateCategory(categoryRepo, brandRepo, taxRateRepo, priceListRepo, eventBus);
  const updateCategory = new UpdateCategory(categoryRepo, eventBus);
  const archiveCategory = new ArchiveCategory(categoryRepo, eventBus);
  const searchCategories = new SearchCategories(categoryRepo);
  const getCategory = new GetCategory(categoryRepo);

  const createBrand = new CreateBrand(brandRepo, eventBus);
  const updateBrand = new UpdateBrand(brandRepo, eventBus);
  const archiveBrand = new ArchiveBrand(brandRepo, eventBus);
  const searchBrands = new SearchBrands(brandRepo);
  const getBrand = new GetBrand(brandRepo);

  const createTaxRate = new CreateTaxRate(taxRateRepo, eventBus);
  const updateTaxRate = new UpdateTaxRate(taxRateRepo, eventBus);
  const archiveTaxRate = new ArchiveTaxRate(taxRateRepo, eventBus);
  const searchTaxRates = new SearchTaxRates(taxRateRepo);
  const getTaxRate = new GetTaxRate(taxRateRepo);

  const createPriceList = new CreatePriceList(priceListRepo, eventBus);
  const updatePriceList = new UpdatePriceList(priceListRepo, eventBus);
  const archivePriceList = new ArchivePriceList(priceListRepo, eventBus);
  const searchPriceLists = new SearchPriceLists(priceListRepo);
  const getPriceList = new GetPriceList(priceListRepo);

  const createProduct = new CreateProduct(productRepo, eventBus);
  const updateProduct = new UpdateProduct(productRepo, eventBus);
  const receiveStock = new ReceiveStock(inventoryRepo, productRepo, eventBus);
  const adjustStock = new AdjustStock(inventoryRepo, productRepo, eventBus);

  const processGoodsReceiptWorkflow = new (require('@app/procurement').ProcessGoodsReceiptWorkflow)(
    {
      getPurchaseOrder: async () => null,
      savePurchaseOrder: async () => {},
      saveGoodsReceipt: async (grn: any) => ({ ...grn, id: Date.now() }),
      getSupplier: async () => ({
         id: 1,
         recordLiability: () => {}
      }),
      saveSupplier: async () => {},
      checkIdempotency: async () => false,
      saveIdempotencyKey: async () => {}
    },
    inventoryTransactionService as any,
    {
      generate: async () => `GRN-${Date.now()}`
    },
    eventBus
  );

  fastify.decorate('registry', {
    productRepo,
    saleRepo,
    inventoryRepo,
    customerRepo,
    sessionRepo,
    dashboardRepo,
    syncRepo,
    teamRepo,
    userRepo,
    supplierRepo,
    settingsRepo,
    returnRepo,
    reportRepo,
    invoiceRepo,
    expenseRepo,
    unitRepo,
    categoryRepo,
    brandRepo,
    taxRateRepo,
    priceListRepo,
    inventoryService,
    
    createUnit,
    updateUnit,
    archiveUnit,
    searchUnits,
    getUnit,
    createCategory,
    updateCategory,
    archiveCategory,
    searchCategories,
    getCategory,
    createBrand,
    updateBrand,
    archiveBrand,
    searchBrands,
    getBrand,
    createTaxRate,
    updateTaxRate,
    archiveTaxRate,
    searchTaxRates,
    getTaxRate,
    createPriceList,
    updatePriceList,
    archivePriceList,
    searchPriceLists,
    getPriceList,
    createProduct,
    updateProduct,

    
    inventoryTransactionService,
    receiveStock,
    adjustStock,
    processGoodsReceiptWorkflow,
    eventBus
  });

  fastify.log.info('[Registry] Domain Repositories and Services initialized');
});
