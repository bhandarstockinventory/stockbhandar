const fs = require('fs');
let content = fs.readFileSync('services/api/src/registry.ts', 'utf8');

// Imports
content = content.replace('PgCategoryRepository', 'PgCategoryRepository,\n  PgBrandRepository,\n  PgTaxRateRepository,\n  PgPriceListRepository');
content = content.replace("GetCategory } from '@app/master-data';", "GetCategory, CreateBrand, UpdateBrand, ArchiveBrand, SearchBrands, GetBrand, CreateTaxRate, UpdateTaxRate, ArchiveTaxRate, SearchTaxRates, GetTaxRate, CreatePriceList, UpdatePriceList, ArchivePriceList, SearchPriceLists, GetPriceList } from '@app/master-data';");

// interface FastifyInstance
content = content.replace('categoryRepo: PgCategoryRepository;', 'categoryRepo: PgCategoryRepository;\n      brandRepo: PgBrandRepository;\n      taxRateRepo: PgTaxRateRepository;\n      priceListRepo: PgPriceListRepository;');
content = content.replace('getCategory: GetCategory;', 'getCategory: GetCategory;\n      createBrand: CreateBrand;\n      updateBrand: UpdateBrand;\n      archiveBrand: ArchiveBrand;\n      searchBrands: SearchBrands;\n      getBrand: GetBrand;\n      createTaxRate: CreateTaxRate;\n      updateTaxRate: UpdateTaxRate;\n      archiveTaxRate: ArchiveTaxRate;\n      searchTaxRates: SearchTaxRates;\n      getTaxRate: GetTaxRate;\n      createPriceList: CreatePriceList;\n      updatePriceList: UpdatePriceList;\n      archivePriceList: ArchivePriceList;\n      searchPriceLists: SearchPriceLists;\n      getPriceList: GetPriceList;');

// Instances
content = content.replace('const categoryRepo = new PgCategoryRepository();', 'const categoryRepo = new PgCategoryRepository();\n  const brandRepo = new PgBrandRepository();\n  const taxRateRepo = new PgTaxRateRepository();\n  const priceListRepo = new PgPriceListRepository();');
content = content.replace('const getCategory = new GetCategory(categoryRepo);', 'const getCategory = new GetCategory(categoryRepo);\n\n  const createBrand = new CreateBrand(brandRepo, eventBus);\n  const updateBrand = new UpdateBrand(brandRepo, eventBus);\n  const archiveBrand = new ArchiveBrand(brandRepo, eventBus);\n  const searchBrands = new SearchBrands(brandRepo);\n  const getBrand = new GetBrand(brandRepo);\n\n  const createTaxRate = new CreateTaxRate(taxRateRepo, eventBus);\n  const updateTaxRate = new UpdateTaxRate(taxRateRepo, eventBus);\n  const archiveTaxRate = new ArchiveTaxRate(taxRateRepo, eventBus);\n  const searchTaxRates = new SearchTaxRates(taxRateRepo);\n  const getTaxRate = new GetTaxRate(taxRateRepo);\n\n  const createPriceList = new CreatePriceList(priceListRepo, eventBus);\n  const updatePriceList = new UpdatePriceList(priceListRepo, eventBus);\n  const archivePriceList = new ArchivePriceList(priceListRepo, eventBus);\n  const searchPriceLists = new SearchPriceLists(priceListRepo);\n  const getPriceList = new GetPriceList(priceListRepo);');

// decorate
content = content.replace('categoryRepo,', 'categoryRepo,\n    brandRepo,\n    taxRateRepo,\n    priceListRepo,');
content = content.replace('getCategory,', 'getCategory,\n    createBrand,\n    updateBrand,\n    archiveBrand,\n    searchBrands,\n    getBrand,\n    createTaxRate,\n    updateTaxRate,\n    archiveTaxRate,\n    searchTaxRates,\n    getTaxRate,\n    createPriceList,\n    updatePriceList,\n    archivePriceList,\n    searchPriceLists,\n    getPriceList,');

fs.writeFileSync('services/api/src/registry.ts', content);
