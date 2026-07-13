import { describe, it, expect } from 'vitest';
import { 
  InMemoryEventStore, 
  InMemoryOutbox, 
  InMemoryUnitOfWork, 
  MockClock, 
  MockIdGenerator, 
} from '@app/platform';
import { Money } from '@app/shared';
import { 
  Category, 
  Brand, 
  Unit, 
  TaxCategory, 
  CatalogProduct, 
  ProductVariant, 
  BarcodeRegistry, 
  PriceList, 
  PriceEntry, 
  PricingEngine, 
  InMemoryCatalogRepository, 
  InMemoryPriceEntryRepository, 
  CreateProductHandler, 
  AddVariantHandler, 
  DuplicateBarcodeException 
} from '../index';

describe('Catalog Bounded Context (Step 5) Certification', () => {

  async function setup() {
    const eventStore = new InMemoryEventStore();
    const outbox = new InMemoryOutbox();
    const uow = new InMemoryUnitOfWork(eventStore, outbox);
    const clock = new MockClock(new Date('2026-07-14T00:00:00Z'));
    const idGenerator = new MockIdGenerator();

    const catalogRepo = new InMemoryCatalogRepository(eventStore, outbox);
    const priceEntryRepo = new InMemoryPriceEntryRepository(eventStore, outbox);

    const barcodeRegistry = new BarcodeRegistry(catalogRepo);
    const pricingEngine = new PricingEngine(priceEntryRepo);

    const createProductHandler = new CreateProductHandler(
      catalogRepo,
      clock,
      uow
    );

    const addVariantHandler = new AddVariantHandler(
      catalogRepo,
      uow
    );

    return {
      eventStore,
      outbox,
      uow,
      clock,
      idGenerator,
      catalogRepo,
      priceEntryRepo,
      barcodeRegistry,
      pricingEngine,
      createProductHandler,
      addVariantHandler
    };
  }

  it('Scenario 1: Setup master taxonomies (Category, Brand, Unit, TaxCategory)', () => {
    const now = Date.now();

    // 1. Category Tree structure
    const parentCat = Category.create('cat-parent-id', 'Apparel', null, now);
    const childCat = Category.create('cat-child-id', 'Shirts', 'cat-parent-id', now);
    expect(parentCat.name()).toBe('Apparel');
    expect(childCat.parentId()).toBe('cat-parent-id');

    // 2. Brand
    const brand = Brand.create('brand-id', 'Levis', now);
    expect(brand.name()).toBe('Levis');

    // 3. Unit capturing fractional precision and carton ratios
    const baseUnit = Unit.create('unit-pcs-id', 'Pieces', 'pcs', null, 1, 0, now);
    const boxUnit = Unit.create('unit-box-id', 'Box of 12', 'box', 'unit-pcs-id', 12, 0, now);
    expect(baseUnit.fractionalPrecision()).toBe(0);
    expect(boxUnit.conversionRatio()).toBe(12);

    // 4. Tax Category
    const gst18 = TaxCategory.create('tax-gst18-id', 'GST 18%', 18.00, now);
    expect(gst18.rate()).toBe(18.00);
  });

  it('Scenario 2: Create Product and Add Variant lifecycle', async () => {
    const { createProductHandler, addVariantHandler, catalogRepo, eventStore } = await setup();

    const productId = 'prod-template-uuid';
    const tenantId = 'tenant-1';

    // 1. Create Baseline Product Template
    await createProductHandler.handle({
      id: productId,
      tenantId,
      businessId: 'business-1',
      name: 'Levis Denim Jacket',
      sku: 'LEVIS-DENIM-JKT',
      costAmount: 1200,
      retailAmount: 2200,
      currency: 'INR',
      categoryId: 'cat-apparel-id',
      brandId: 'brand-levis-id',
      unitId: 'unit-pcs-id',
      taxCategoryId: 'tax-gst18-id'
    });

    const product = await catalogRepo.findById(productId);
    expect(product).not.toBeNull();
    expect(product?.name()).toBe('Levis Denim Jacket');
    expect(product?.costPrice().amount).toBe(12000000); // Money cents (4 decimals)

    // 2. Add Variant to the Product Template
    const variantId = 'var-medium-blue-uuid';
    await addVariantHandler.handle({
      productId,
      variantId,
      tenantId,
      name: 'Levis Denim Jacket - Medium / Blue',
      sku: 'LEVIS-JKT-M-BLUE',
      options: { Size: 'Medium', Color: 'Blue' }
    });

    const updatedProduct = await catalogRepo.findById(productId);
    expect(updatedProduct?.variants().length).toBe(1);
    expect(updatedProduct?.variants()[0].sku()).toBe('LEVIS-JKT-M-BLUE');
    expect(updatedProduct?.variants()[0].options()).toEqual({ Size: 'Medium', Color: 'Blue' });

    // Verify aggregate version incremented
    expect(updatedProduct?.version).toBe(2);

    // Verify events in event store
    const events = await eventStore.getAllEvents();
    expect(events.some(e => e.eventType === 'CatalogProductCreated')).toBe(true);
    expect(events.some(e => e.eventType === 'VariantAddedToProduct')).toBe(true);
  });

  it('Scenario 3: Enforce Tenant-scoped Barcode uniqueness via BarcodeRegistry', async () => {
    const { createProductHandler, catalogRepo, barcodeRegistry, clock } = await setup();

    const tenantId = 'tenant-1';
    const barcodeValue = '8901030752834';

    // Create Product A
    await createProductHandler.handle({
      id: 'prod-a',
      tenantId,
      businessId: 'business-1',
      name: 'Product A',
      sku: 'PROD-A',
      costAmount: 10,
      retailAmount: 20,
      currency: 'INR',
      categoryId: null,
      brandId: null,
      unitId: null,
      taxCategoryId: null
    });

    const productA = (await catalogRepo.findById('prod-a'))!;
    const barcodeObj = await barcodeRegistry.registerBarcode(tenantId, 'prod-a', null, barcodeValue, 'EAN13', true);
    productA.addBarcode(barcodeObj);
    await catalogRepo.save(productA);

    // Create Product B
    await createProductHandler.handle({
      id: 'prod-b',
      tenantId,
      businessId: 'business-1',
      name: 'Product B',
      sku: 'PROD-B',
      costAmount: 15,
      retailAmount: 30,
      currency: 'INR',
      categoryId: null,
      brandId: null,
      unitId: null,
      taxCategoryId: null
    });

    // Attempting to register the same barcode on Product B must throw DuplicateBarcodeException
    await expect(
      barcodeRegistry.registerBarcode(tenantId, 'prod-b', null, barcodeValue, 'EAN13', true)
    ).rejects.toThrow(DuplicateBarcodeException);
  });

  it('Scenario 4: Decoupled Price Resolution (PricingEngine + IPriceProvider)', async () => {
    const { createProductHandler, addVariantHandler, catalogRepo, priceEntryRepo, pricingEngine, clock, uow } = await setup();

    const tenantId = 'tenant-1';
    const productId = 'prod-tshirt';
    const variantId = 'var-xl-red';
    const priceListId = 'price-list-wholesale';

    // 1. Create Product Template and Variant
    await createProductHandler.handle({
      id: productId,
      tenantId,
      businessId: 'business-1',
      name: 'Cotton T-Shirt',
      sku: 'COTTON-TSHIRT',
      costAmount: 250,
      retailAmount: 500, // Baseline retail price: 500 INR
      currency: 'INR',
      categoryId: null,
      brandId: null,
      unitId: null,
      taxCategoryId: null
    });

    await addVariantHandler.handle({
      productId,
      variantId,
      tenantId,
      name: 'Cotton T-Shirt - XL / Red',
      sku: 'TSHIRT-XL-RED',
      options: { Size: 'XL', Color: 'Red' }
    });

    const product = (await catalogRepo.findById(productId))!;
    const fallbackPrice = product.retailPrice();

    // 2. Setup Wholesale Price List
    const now = clock.currentTime().getTime();
    const wholesaleList = PriceList.create(priceListId, tenantId, 'Wholesale Price List', 'WHOLESALE', now);

    // 3. Register Price Entries (Volume tiers)
    // Tier 1: Wholesale override = 400 INR for Qty >= 10
    const entry1 = PriceEntry.create(
      'entry-1',
      tenantId,
      priceListId,
      productId,
      variantId,
      Money.fromDecimal(400, 'INR'),
      10,
      now,
      null,
      now
    );

    // Tier 2: Wholesale override = 350 INR for Qty >= 50
    const entry2 = PriceEntry.create(
      'entry-2',
      tenantId,
      priceListId,
      productId,
      variantId,
      Money.fromDecimal(350, 'INR'),
      50,
      now,
      null,
      now
    );

    await uow.execute(async (tx) => {
      await priceEntryRepo.save(entry1, undefined, tx);
      await priceEntryRepo.save(entry2, undefined, tx);
    });

    // 4. Test price lookup matching volume tiers
    // Look up for Qty = 5 (Should fallback to baseline retail price: 500 INR)
    const price5 = await pricingEngine.calculatePrice(
      tenantId,
      priceListId,
      productId,
      variantId,
      5,
      now,
      fallbackPrice
    );
    expect(price5.amount).toBe(5000000); // 500 INR

    // Look up for Qty = 15 (Should select Tier 1: 400 INR)
    const price15 = await pricingEngine.calculatePrice(
      tenantId,
      priceListId,
      productId,
      variantId,
      15,
      now,
      fallbackPrice
    );
    expect(price15.amount).toBe(4000000); // 400 INR

    // Look up for Qty = 60 (Should select Tier 2: 350 INR)
    const price60 = await pricingEngine.calculatePrice(
      tenantId,
      priceListId,
      productId,
      variantId,
      60,
      now,
      fallbackPrice
    );
    expect(price60.amount).toBe(3500000); // 350 INR
  });
});
