"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  AddVariantHandler: () => AddVariantHandler,
  BarcodeAddedToProduct: () => BarcodeAddedToProduct,
  BarcodeRegistry: () => BarcodeRegistry,
  Brand: () => Brand,
  CatalogProduct: () => CatalogProduct,
  CatalogProductCreated: () => CatalogProductCreated,
  CatalogProductUpdated: () => CatalogProductUpdated,
  Category: () => Category,
  CreateProduct: () => CreateProduct,
  CreateProductHandler: () => CreateProductHandler,
  DuplicateBarcodeException: () => DuplicateBarcodeException,
  InMemoryCatalogRepository: () => InMemoryCatalogRepository,
  InMemoryPriceEntryRepository: () => InMemoryPriceEntryRepository,
  InvalidSkuException: () => InvalidSkuException,
  PriceAlreadyExistsException: () => PriceAlreadyExistsException,
  PriceEntry: () => PriceEntry,
  PriceList: () => PriceList,
  PricingEngine: () => PricingEngine,
  ProductBarcode: () => ProductBarcode,
  ProductVariant: () => ProductVariant,
  TaxCategory: () => TaxCategory,
  Unit: () => Unit,
  UpdateProduct: () => UpdateProduct,
  VariantAddedToProduct: () => VariantAddedToProduct
});
module.exports = __toCommonJS(index_exports);

// src/domain/ProductBarcode.ts
var import_shared = require("@app/shared");
var ProductBarcode = class extends import_shared.ValueObject {
  constructor(barcode, barcodeType, isPrimary) {
    super();
    this.barcode = barcode;
    this.barcodeType = barcodeType;
    this.isPrimary = isPrimary;
    if (!barcode) throw new Error("Barcode value cannot be empty.");
  }
  barcode;
  barcodeType;
  isPrimary;
};

// src/domain/ProductVariant.ts
var ProductVariant = class {
  constructor(id, _state) {
    this.id = id;
    this._state = _state;
  }
  id;
  _state;
  name() {
    return this._state.name;
  }
  sku() {
    return this._state.sku;
  }
  options() {
    return this._state.options;
  }
  isActive() {
    return this._state.isActive;
  }
  barcodes() {
    return this._state.barcodes;
  }
  toSnapshot() {
    return {
      id: this.id,
      name: this._state.name,
      sku: this._state.sku,
      options: { ...this._state.options },
      isActive: this._state.isActive,
      barcodes: this._state.barcodes.map((b) => ({ barcode: b.barcode, barcodeType: b.barcodeType, isPrimary: b.isPrimary }))
    };
  }
};

// src/domain/Category.ts
var Category = class _Category {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  name() {
    return this._state.name;
  }
  parentId() {
    return this._state.parentId;
  }
  static create(id, name, parentId, now) {
    return new _Category(id, 1, false, now, now, { name, parentId });
  }
  getDomainEvents() {
    return [];
  }
  clearDomainEvents() {
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/Brand.ts
var Brand = class _Brand {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  name() {
    return this._state.name;
  }
  static create(id, name, now) {
    return new _Brand(id, 1, false, now, now, { name });
  }
  getDomainEvents() {
    return [];
  }
  clearDomainEvents() {
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/Unit.ts
var Unit = class _Unit {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  name() {
    return this._state.name;
  }
  code() {
    return this._state.code;
  }
  baseUnitId() {
    return this._state.baseUnitId;
  }
  conversionRatio() {
    return this._state.conversionRatio;
  }
  fractionalPrecision() {
    return this._state.fractionalPrecision;
  }
  static create(id, name, code, baseUnitId, conversionRatio, fractionalPrecision, now) {
    return new _Unit(id, 1, false, now, now, {
      name,
      code,
      baseUnitId,
      conversionRatio,
      fractionalPrecision
    });
  }
  getDomainEvents() {
    return [];
  }
  clearDomainEvents() {
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/TaxCategory.ts
var TaxCategory = class _TaxCategory {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  name() {
    return this._state.name;
  }
  rate() {
    return this._state.rate;
  }
  static create(id, name, rate, now) {
    return new _TaxCategory(id, 1, false, now, now, { name, rate });
  }
  getDomainEvents() {
    return [];
  }
  clearDomainEvents() {
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/PriceList.ts
var PriceList = class _PriceList {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  tenantId() {
    return this._state.tenantId;
  }
  name() {
    return this._state.name;
  }
  type() {
    return this._state.type;
  }
  isActive() {
    return this._state.isActive;
  }
  static create(id, tenantId, name, type, now) {
    return new _PriceList(id, 1, false, now, now, {
      tenantId,
      name,
      type,
      isActive: true
    });
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/PriceEntry.ts
var PriceEntry = class _PriceEntry {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  tenantId() {
    return this._state.tenantId;
  }
  priceListId() {
    return this._state.priceListId;
  }
  productId() {
    return this._state.productId;
  }
  variantId() {
    return this._state.variantId;
  }
  price() {
    return this._state.price;
  }
  minimumQuantity() {
    return this._state.minimumQuantity;
  }
  effectiveFrom() {
    return this._state.effectiveFrom;
  }
  effectiveTo() {
    return this._state.effectiveTo;
  }
  static create(id, tenantId, priceListId, productId, variantId, price, minimumQuantity, effectiveFrom, effectiveTo, now) {
    return new _PriceEntry(id, 1, false, now, now, {
      tenantId,
      priceListId,
      productId,
      variantId,
      price,
      minimumQuantity,
      effectiveFrom,
      effectiveTo
    });
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return { ...this._state };
  }
  conflictPolicy() {
    return "ServerWins";
  }
};

// src/domain/CatalogProduct.ts
var import_shared4 = require("@app/shared");

// src/exceptions/Exceptions.ts
var import_shared2 = require("@app/shared");
var InvalidSkuException = class extends import_shared2.DomainError {
  constructor(sku) {
    super(`The SKU '${sku}' is invalid or empty.`, "INVALID_SKU");
  }
};
var DuplicateBarcodeException = class extends import_shared2.DomainError {
  constructor(barcode) {
    super(`Barcode '${barcode}' is already associated with another product or variant in this tenant.`, "DUPLICATE_BARCODE");
  }
};
var PriceAlreadyExistsException = class extends import_shared2.DomainError {
  constructor(priceListId, minQty) {
    super(`A price override for list '${priceListId}' and minimum quantity ${minQty} already exists.`, "PRICE_ALREADY_EXISTS");
  }
};

// src/events/CatalogEvents.ts
var import_shared3 = require("@app/shared");
var CatalogProductCreated = class extends import_shared3.DomainEvent {
  constructor(id, sku, name) {
    super("CatalogProductCreated", id, crypto.randomUUID());
    this.sku = sku;
    this.name = name;
  }
  sku;
  name;
};
var CatalogProductUpdated = class extends import_shared3.DomainEvent {
  constructor(id, name, sku) {
    super("CatalogProductUpdated", id, crypto.randomUUID());
    this.name = name;
    this.sku = sku;
  }
  name;
  sku;
};
var BarcodeAddedToProduct = class extends import_shared3.DomainEvent {
  constructor(id, barcode) {
    super("BarcodeAddedToProduct", id, crypto.randomUUID());
    this.barcode = barcode;
  }
  barcode;
};
var VariantAddedToProduct = class extends import_shared3.DomainEvent {
  constructor(id, variantId, sku) {
    super("VariantAddedToProduct", id, crypto.randomUUID());
    this.variantId = variantId;
    this.sku = sku;
  }
  variantId;
  sku;
};

// src/domain/CatalogProduct.ts
var CatalogProduct = class _CatalogProduct {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
  }
  id;
  version;
  isDeleted;
  createdAt;
  updatedAt;
  _state;
  _domainEvents = [];
  tenantId() {
    return this._state.tenantId;
  }
  businessId() {
    return this._state.businessId;
  }
  categoryId() {
    return this._state.categoryId;
  }
  brandId() {
    return this._state.brandId;
  }
  unitId() {
    return this._state.unitId;
  }
  taxCategoryId() {
    return this._state.taxCategoryId;
  }
  name() {
    return this._state.name;
  }
  sku() {
    return this._state.sku;
  }
  description() {
    return this._state.description;
  }
  costPrice() {
    return this._state.costPrice;
  }
  retailPrice() {
    return this._state.retailPrice;
  }
  trackInventory() {
    return this._state.trackInventory;
  }
  reorderLevel() {
    return this._state.reorderLevel;
  }
  barcodes() {
    return this._state.barcodes;
  }
  variants() {
    return this._state.variants;
  }
  isActive() {
    return this._state.isActive;
  }
  static create(id, tenantId, businessId, name, sku, costPrice, retailPrice, categoryId, brandId, unitId, taxCategoryId, createdAt) {
    if (!sku) throw new InvalidSkuException(sku);
    const product = new _CatalogProduct(id, 1, false, createdAt, createdAt, {
      tenantId,
      businessId,
      categoryId,
      brandId,
      unitId,
      taxCategoryId,
      name,
      sku,
      description: null,
      costPrice,
      retailPrice,
      trackInventory: true,
      reorderLevel: 0,
      isActive: true,
      barcodes: [],
      variants: []
    });
    product._domainEvents.push(new CatalogProductCreated(id, sku, name));
    return product;
  }
  static reconstitute(data) {
    return new _CatalogProduct(
      data.id,
      data.version ?? 1,
      false,
      data.createdAt ?? Date.now(),
      data.updatedAt ?? Date.now(),
      {
        tenantId: data.tenantId || String(data.businessId),
        businessId: String(data.businessId),
        categoryId: data.categoryId || null,
        brandId: data.brandId || null,
        unitId: data.unitId || null,
        taxCategoryId: data.taxCategoryId || data.taxRateId || null,
        name: data.name,
        sku: data.sku || "",
        description: data.description || null,
        costPrice: data.costPrice ? import_shared4.Money.fromDecimal(parseFloat(data.costPrice), "INR") : import_shared4.Money.fromDecimal(0, "INR"),
        retailPrice: data.retailPrice ? import_shared4.Money.fromDecimal(parseFloat(data.retailPrice), "INR") : import_shared4.Money.fromDecimal(0, "INR"),
        trackInventory: data.trackInventory ?? true,
        reorderLevel: data.reorderLevel ? parseFloat(data.reorderLevel) : 0,
        isActive: data.isActive ?? true,
        barcodes: (data.barcodes || []).map((b) => new ProductBarcode(b.barcode, b.barcodeType || "EAN13", b.isPrimary)),
        variants: []
      }
    );
  }
  updateDetails(name, sku) {
    if (!sku) throw new InvalidSkuException(sku);
    this._state = { ...this._state, name, sku };
    this.version++;
    this._domainEvents.push(new CatalogProductUpdated(this.id, name, sku));
  }
  addBarcode(barcode) {
    this._state.barcodes.push(barcode);
    this.version++;
    this._domainEvents.push(new BarcodeAddedToProduct(this.id, barcode.barcode));
  }
  addVariant(variant) {
    if (this._state.variants.some((v) => v.sku() === variant.sku() || v.id === variant.id)) {
      throw new Error(`Variant SKU '${variant.sku()}' or ID '${variant.id}' already exists.`);
    }
    this._state.variants.push(variant);
    this.version++;
    this._domainEvents.push(new VariantAddedToProduct(this.id, variant.id, variant.sku()));
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  conflictPolicy() {
    return "ServerWins";
  }
  toSnapshot() {
    return {
      ...this._state,
      costPrice: this._state.costPrice,
      retailPrice: this._state.retailPrice,
      barcodes: this._state.barcodes.map((b) => ({ barcode: b.barcode, barcodeType: b.barcodeType, isPrimary: b.isPrimary })),
      variants: this._state.variants.map((v) => v.toSnapshot())
    };
  }
};

// src/repositories/InMemoryCatalogRepository.ts
var InMemoryCatalogRepository = class {
  constructor(eventStore, outbox) {
    this.eventStore = eventStore;
    this.outbox = outbox;
  }
  eventStore;
  outbox;
  products = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0 && aggregate.version !== expectedVersion) {
      throw new Error("ConcurrencyException");
    }
    this.products.set(aggregate.id, aggregate);
    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map((e) => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: "CatalogProduct",
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map((e) => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: "PENDING",
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }
  async findById(id) {
    return this.products.get(id) || null;
  }
  async exists(id) {
    return this.products.has(id);
  }
  async delete(id, tx) {
    this.products.delete(id);
  }
  async findByBarcode(barcode, tenantId) {
    for (const p of this.products.values()) {
      if (p.tenantId() === tenantId) {
        if (p.barcodes().some((b) => b.barcode === barcode)) return p;
        if (p.variants().some((v) => v.barcodes().some((b) => b.barcode === barcode))) return p;
      }
    }
    return null;
  }
  async findBySku(sku, tenantId) {
    for (const p of this.products.values()) {
      if (p.tenantId() === tenantId) {
        if (p.sku() === sku) return p;
        if (p.variants().some((v) => v.sku() === sku)) return p;
      }
    }
    return null;
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.products.values());
  }
  async *stream(specification, sort) {
    for (const p of this.products.values()) {
      yield p;
    }
  }
  async count(specification) {
    return this.products.size;
  }
};

// src/repositories/InMemoryPriceEntryRepository.ts
var InMemoryPriceEntryRepository = class {
  constructor(eventStore, outbox) {
    this.eventStore = eventStore;
    this.outbox = outbox;
  }
  eventStore;
  outbox;
  entries = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0 && aggregate.version !== expectedVersion) {
      throw new Error("ConcurrencyException");
    }
    this.entries.set(aggregate.id, aggregate);
    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map((e) => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: "PriceEntry",
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map((e) => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: "PENDING",
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }
  async findById(id) {
    return this.entries.get(id) || null;
  }
  async exists(id) {
    return this.entries.has(id);
  }
  async delete(id, tx) {
    this.entries.delete(id);
  }
  async findActivePrices(tenantId, priceListId, productId, variantId, atTimestamp) {
    const list = [];
    for (const e of this.entries.values()) {
      if (e.tenantId() === tenantId && e.priceListId() === priceListId && e.productId() === productId && e.variantId() === variantId && atTimestamp >= e.effectiveFrom() && (e.effectiveTo() === null || atTimestamp <= e.effectiveTo())) {
        list.push(e);
      }
    }
    return list;
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.entries.values());
  }
  async *stream(specification, sort) {
    for (const e of this.entries.values()) {
      yield e;
    }
  }
  async count(specification) {
    return this.entries.size;
  }
};

// src/services/BarcodeRegistry.ts
var BarcodeRegistry = class {
  constructor(catalogRepo) {
    this.catalogRepo = catalogRepo;
  }
  catalogRepo;
  async registerBarcode(tenantId, productId, variantId, barcodeValue, type, isPrimary) {
    const existing = await this.catalogRepo.findByBarcode(barcodeValue, tenantId);
    if (existing && existing.id !== productId) {
      throw new DuplicateBarcodeException(barcodeValue);
    }
    return new ProductBarcode(barcodeValue, type, isPrimary);
  }
};

// src/services/PricingEngine.ts
var PricingEngine = class {
  constructor(priceProvider) {
    this.priceProvider = priceProvider;
  }
  priceProvider;
  async calculatePrice(tenantId, priceListId, productId, variantId, quantity, atTimestamp, fallbackPrice) {
    const activeEntries = await this.priceProvider.findActivePrices(
      tenantId,
      priceListId,
      productId,
      variantId,
      atTimestamp
    );
    const eligibleEntries = activeEntries.filter((e) => quantity >= e.minimumQuantity()).sort((a, b) => b.minimumQuantity() - a.minimumQuantity());
    if (eligibleEntries.length > 0) {
      return eligibleEntries[0].price();
    }
    return fallbackPrice;
  }
};

// src/use-cases/CreateProductHandler.ts
var import_shared5 = require("@app/shared");
var CreateProductHandler = class {
  constructor(catalogRepo, clock, uow) {
    this.catalogRepo = catalogRepo;
    this.clock = clock;
    this.uow = uow;
  }
  catalogRepo;
  clock;
  uow;
  async handle(command) {
    const existing = await this.catalogRepo.findBySku(command.sku, command.tenantId);
    if (existing) {
      throw new Error(`Product with SKU '${command.sku}' already exists.`);
    }
    const now = this.clock.currentTime().getTime();
    await this.uow.execute(async (tx) => {
      const product = CatalogProduct.create(
        command.id,
        command.tenantId,
        command.businessId,
        command.name,
        command.sku,
        import_shared5.Money.fromDecimal(command.costAmount, command.currency),
        import_shared5.Money.fromDecimal(command.retailAmount, command.currency),
        command.categoryId,
        command.brandId,
        command.unitId,
        command.taxCategoryId,
        now
      );
      await this.catalogRepo.save(product, void 0, tx);
    });
  }
};

// src/use-cases/AddVariantHandler.ts
var AddVariantHandler = class {
  constructor(catalogRepo, uow) {
    this.catalogRepo = catalogRepo;
    this.uow = uow;
  }
  catalogRepo;
  uow;
  async handle(command) {
    const product = await this.catalogRepo.findById(command.productId);
    if (!product) throw new Error("Product not found.");
    const existingSku = await this.catalogRepo.findBySku(command.sku, command.tenantId);
    if (existingSku) {
      throw new Error(`Variant SKU '${command.sku}' is already in use.`);
    }
    await this.uow.execute(async (tx) => {
      const variant = new ProductVariant(command.variantId, {
        name: command.name,
        sku: command.sku,
        options: command.options,
        isActive: true,
        barcodes: []
      });
      product.addVariant(variant);
      await this.catalogRepo.save(product, void 0, tx);
    });
  }
};

// src/use-cases/CreateProduct.ts
var import_events = require("@app/events");
var import_uuid = require("uuid");
var import_shared6 = require("@app/shared");
var CreateProduct = class {
  constructor(productRepo, eventBus) {
    this.productRepo = productRepo;
    this.eventBus = eventBus;
  }
  productRepo;
  eventBus;
  async execute(input) {
    const id = input.id || crypto.randomUUID();
    if (input.sku) {
      const existing = await this.productRepo.findBySku(input.sku, input.businessId);
      if (existing) {
        throw new Error(`Product with SKU ${input.sku} already exists.`);
      }
    }
    const costPrice = import_shared6.Money.fromDecimal(0, "INR");
    const retailPrice = import_shared6.Money.fromDecimal(
      input.prices?.[0]?.price || 0,
      input.prices?.[0]?.currency || "INR"
    );
    const aggregate = CatalogProduct.create(
      id,
      String(input.businessId),
      String(input.businessId),
      input.name,
      input.sku || `SKU-${id}`,
      costPrice,
      retailPrice,
      input.categoryId ? String(input.categoryId) : null,
      input.brandId ? String(input.brandId) : null,
      input.unitId ? String(input.unitId) : null,
      input.taxRateId ? String(input.taxRateId) : null,
      Date.now()
    );
    if (input.barcodes) {
      for (const b of input.barcodes) {
        aggregate.addBarcode(
          new ProductBarcode(b.barcode, b.type, b.isPrimary)
        );
      }
    }
    await this.productRepo.save(aggregate);
    const savedState = aggregate.toSnapshot();
    const businessTransactionId = `PROD-CRE-${(0, import_uuid.v4)()}`;
    await this.eventBus.publish(import_events.EVENTS.PRODUCT_CREATED, {
      productId: aggregate.id,
      businessId: Number(savedState.businessId),
      userId: input.userId,
      businessTransactionId,
      name: savedState.name,
      barcode: savedState.barcodes?.[0]?.barcode,
      price: retailPrice.amount / 1e4
    });
    return {
      id: aggregate.id,
      businessId: Number(savedState.businessId),
      name: savedState.name,
      sku: savedState.sku,
      isActive: savedState.isActive,
      barcodes: savedState.barcodes
    };
  }
};

// src/use-cases/UpdateProduct.ts
var import_events2 = require("@app/events");
var import_uuid2 = require("uuid");
var UpdateProduct = class {
  constructor(productRepo, eventBus) {
    this.productRepo = productRepo;
    this.eventBus = eventBus;
  }
  productRepo;
  eventBus;
  async execute(input) {
    const aggregate = await this.productRepo.findById(input.productId, input.businessId);
    if (!aggregate || Number(aggregate.businessId()) !== input.businessId) throw new Error("Product not found");
    if (input.details) {
      aggregate.updateDetails(
        input.details.name || aggregate.name(),
        input.details.sku || aggregate.sku()
      );
    }
    if (input.barcodes) {
      for (const b of input.barcodes) {
        if (!b.remove) {
          aggregate.addBarcode(
            new ProductBarcode(b.barcode, b.type, b.isPrimary)
          );
        }
      }
    }
    await this.productRepo.save(aggregate);
    const savedState = aggregate.toSnapshot();
    const businessTransactionId = `PROD-UPD-${(0, import_uuid2.v4)()}`;
    await this.eventBus.publish(import_events2.EVENTS.PRODUCT_UPDATED, {
      productId: aggregate.id,
      businessId: Number(savedState.businessId),
      userId: input.userId,
      businessTransactionId
    });
    return {
      id: aggregate.id,
      businessId: Number(savedState.businessId),
      name: savedState.name,
      sku: savedState.sku,
      isActive: savedState.isActive,
      barcodes: savedState.barcodes
    };
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AddVariantHandler,
  BarcodeAddedToProduct,
  BarcodeRegistry,
  Brand,
  CatalogProduct,
  CatalogProductCreated,
  CatalogProductUpdated,
  Category,
  CreateProduct,
  CreateProductHandler,
  DuplicateBarcodeException,
  InMemoryCatalogRepository,
  InMemoryPriceEntryRepository,
  InvalidSkuException,
  PriceAlreadyExistsException,
  PriceEntry,
  PriceList,
  PricingEngine,
  ProductBarcode,
  ProductVariant,
  TaxCategory,
  Unit,
  UpdateProduct,
  VariantAddedToProduct
});
