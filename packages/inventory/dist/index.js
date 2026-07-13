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
  AdjustStock: () => AdjustStock,
  CreateProduct: () => import_catalog2.CreateProduct,
  DocumentOrigin: () => DocumentOrigin,
  GoodsReceiptCompletedHandler: () => GoodsReceiptCompletedHandler,
  InMemoryInventoryLedgerRepository: () => InMemoryInventoryLedgerRepository,
  InMemoryReservationRepository: () => InMemoryReservationRepository,
  InMemoryStockItemRepository: () => InMemoryStockItemRepository,
  InventoryAvailabilityService: () => InventoryAvailabilityService,
  InventoryLedgerEntry: () => InventoryLedgerEntry,
  InventoryPolicies: () => InventoryPolicies,
  InventoryPostingValidator: () => InventoryPostingValidator,
  InventoryService: () => InventoryService,
  InventoryTransactionService: () => InventoryTransactionService,
  LedgerEntryCreated: () => LedgerEntryCreated,
  NegativeStockPolicy: () => NegativeStockPolicy,
  NegativeStockWarningRaised: () => NegativeStockWarningRaised,
  PostInventoryMovementCommand: () => PostInventoryMovementCommand,
  PostInventoryMovementHandler: () => PostInventoryMovementHandler,
  ProductAggregate: () => import_catalog.CatalogProduct,
  ProductInventoryProjection: () => ProductInventoryProjection,
  ProductPolicies: () => ProductPolicies,
  ReceiveStock: () => ReceiveStock,
  Reservation: () => Reservation,
  ReservationCancelled: () => ReservationCancelled,
  ReservationCreated: () => ReservationCreated,
  ReservationExpired: () => ReservationExpired,
  ReservationFulfilled: () => ReservationFulfilled,
  ReservationReleased: () => ReservationReleased,
  StockAdjusted: () => StockAdjusted,
  StockBelowThreshold: () => StockBelowThreshold,
  StockDimensions: () => StockDimensions,
  StockItem: () => StockItem,
  StockItemCreated: () => StockItemCreated,
  StockMovement: () => StockMovement,
  StockMovementDocument: () => StockMovementDocument,
  StockMovementLine: () => StockMovementLine,
  UpdateProduct: () => import_catalog3.UpdateProduct,
  WeightedAverageCostingPolicy: () => WeightedAverageCostingPolicy
});
module.exports = __toCommonJS(index_exports);

// src/domain/StockDimensions.ts
var import_shared = require("@app/shared");
var StockDimensions = class extends import_shared.ValueObject {
  constructor(locationId, batchNumber = null, serialNumber = null, status = "AVAILABLE", binCode = null, expiryDate = null, ownerId = null, containerId = null, zoneId = null) {
    super();
    this.locationId = locationId;
    this.batchNumber = batchNumber;
    this.serialNumber = serialNumber;
    this.status = status;
    this.binCode = binCode;
    this.expiryDate = expiryDate;
    this.ownerId = ownerId;
    this.containerId = containerId;
    this.zoneId = zoneId;
    if (!locationId) throw new Error("Location ID is required for stock dimensions.");
  }
  toKey() {
    return `${this.locationId}:${this.batchNumber || ""}:${this.serialNumber || ""}:${this.status}:${this.binCode || ""}:${this.ownerId || ""}:${this.containerId || ""}:${this.zoneId || ""}`;
  }
};

// src/domain/NegativeStockPolicy.ts
var NegativeStockPolicy = class {
  static evaluate(currentQty, changeQty, settings) {
    const projectedQuantity = currentQty.add(changeQty);
    const projectedAmount = projectedQuantity.amount;
    if (projectedAmount >= 0) {
      return {
        decision: "ALLOWED",
        message: "Stock level is sufficient.",
        overrideRequired: false,
        auditRequired: false,
        projectedQuantity
      };
    }
    if (settings.allowNegativeStock) {
      return {
        decision: "WARNING",
        message: "Stock level will go negative. Proceeding with warning.",
        overrideRequired: false,
        auditRequired: true,
        projectedQuantity
      };
    }
    return {
      decision: "BLOCKED",
      message: "Insufficient stock. Transaction blocked.",
      overrideRequired: true,
      auditRequired: false,
      projectedQuantity
    };
  }
};

// src/domain/StockItem.ts
var import_platform = require("@app/platform");

// src/events/InventoryEvents.ts
var import_shared2 = require("@app/shared");
var StockAdjusted = class extends import_shared2.DomainEvent {
  constructor(id, changeDecimal, decision) {
    super("StockAdjusted", id, crypto.randomUUID());
    this.changeDecimal = changeDecimal;
    this.decision = decision;
  }
};
var StockItemCreated = class extends import_shared2.DomainEvent {
  constructor(id, tenantId, productId) {
    super("StockItemCreated", id, crypto.randomUUID());
    this.tenantId = tenantId;
    this.productId = productId;
  }
};
var NegativeStockWarningRaised = class extends import_shared2.DomainEvent {
  constructor(id, changeDecimal) {
    super("NegativeStockWarningRaised", id, crypto.randomUUID());
    this.changeDecimal = changeDecimal;
  }
};
var ReservationCreated = class extends import_shared2.DomainEvent {
  constructor(id, stockItemId, quantityDecimal) {
    super("ReservationCreated", id, crypto.randomUUID());
    this.stockItemId = stockItemId;
    this.quantityDecimal = quantityDecimal;
  }
};
var ReservationReleased = class extends import_shared2.DomainEvent {
  constructor(id) {
    super("ReservationReleased", id, crypto.randomUUID());
  }
};
var ReservationCancelled = class extends import_shared2.DomainEvent {
  constructor(id) {
    super("ReservationCancelled", id, crypto.randomUUID());
  }
};
var ReservationFulfilled = class extends import_shared2.DomainEvent {
  constructor(id) {
    super("ReservationFulfilled", id, crypto.randomUUID());
  }
};
var ReservationExpired = class extends import_shared2.DomainEvent {
  constructor(id) {
    super("ReservationExpired", id, crypto.randomUUID());
  }
};
var LedgerEntryCreated = class extends import_shared2.DomainEvent {
  constructor(id, productId, quantityDecimal) {
    super("LedgerEntryCreated", id, crypto.randomUUID());
    this.productId = productId;
    this.quantityDecimal = quantityDecimal;
  }
};
var StockBelowThreshold = class extends import_shared2.DomainEvent {
  constructor(id, availableDecimal, thresholdDecimal) {
    super("StockBelowThreshold", id, crypto.randomUUID());
    this.availableDecimal = availableDecimal;
    this.thresholdDecimal = thresholdDecimal;
  }
};

// src/domain/StockItem.ts
var StockItem = class _StockItem {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
    this._domainEvents = [];
  }
  tenantId() {
    return this._state.tenantId;
  }
  productId() {
    return this._state.productId;
  }
  dimensions() {
    return this._state.dimensions;
  }
  quantity() {
    return this._state.quantity;
  }
  static create(id, tenantId, productId, dimensions, unit, precision, now) {
    const item = new _StockItem(id, 1, false, now, now, {
      tenantId,
      productId,
      dimensions,
      quantity: new import_platform.Quantity(0, unit, precision)
    });
    item._domainEvents.push(new StockItemCreated(id, tenantId, productId));
    return item;
  }
  adjustStock(change, evaluation, now) {
    if (evaluation.decision === "BLOCKED") {
      throw new Error(evaluation.message);
    }
    if (evaluation.decision === "WARNING") {
      this._domainEvents.push(new NegativeStockWarningRaised(this.id, change.toDecimal()));
    }
    const nextQty = this._state.quantity.add(change);
    this._state = {
      ...this._state,
      quantity: nextQty
    };
    this.version++;
    this._domainEvents.push(new StockAdjusted(this.id, change.toDecimal(), evaluation.decision));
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
    return "Merge";
  }
};

// src/domain/Reservation.ts
var Reservation = class _Reservation {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
    this._domainEvents = [];
  }
  tenantId() {
    return this._state.tenantId;
  }
  sourceDocumentId() {
    return this._state.sourceDocumentId;
  }
  stockItemId() {
    return this._state.stockItemId;
  }
  quantity() {
    return this._state.quantity;
  }
  expiresAt() {
    return this._state.expiresAt;
  }
  status() {
    return this._state.status;
  }
  static create(id, tenantId, sourceDocumentId, stockItemId, quantity, expiresAt, now) {
    const reservation = new _Reservation(id, 1, false, now, now, {
      tenantId,
      sourceDocumentId,
      stockItemId,
      quantity,
      expiresAt,
      status: "ACTIVE"
    });
    reservation._domainEvents.push(new ReservationCreated(id, stockItemId, quantity.toDecimal()));
    return reservation;
  }
  isExpired(now) {
    return this._state.status === "ACTIVE" && this._state.expiresAt !== null && now > this._state.expiresAt;
  }
  expire() {
    if (this._state.status !== "ACTIVE") throw new Error("Only active reservations can be expired.");
    this._state = { ...this._state, status: "EXPIRED" };
    this.version++;
    this._domainEvents.push(new ReservationExpired(this.id));
  }
  release() {
    if (this._state.status !== "ACTIVE") throw new Error("Only active reservations can be released.");
    this._state = { ...this._state, status: "RELEASED" };
    this.version++;
    this._domainEvents.push(new ReservationReleased(this.id));
  }
  fulfill() {
    if (this._state.status !== "ACTIVE") throw new Error("Only active reservations can be fulfilled.");
    this._state = { ...this._state, status: "FULFILLED" };
    this.version++;
    this._domainEvents.push(new ReservationFulfilled(this.id));
  }
  cancel() {
    if (this._state.status !== "ACTIVE") throw new Error("Only active reservations can be cancelled.");
    this._state = { ...this._state, status: "CANCELLED" };
    this.version++;
    this._domainEvents.push(new ReservationCancelled(this.id));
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
    return "Immutable";
  }
};

// src/domain/InventoryLedgerEntry.ts
var InventoryLedgerEntry = class {
  constructor(id, _state) {
    this.id = id;
    this._state = _state;
  }
  tenantId() {
    return this._state.tenantId;
  }
  productId() {
    return this._state.productId;
  }
  dimensions() {
    return this._state.dimensions;
  }
  quantity() {
    return this._state.quantity;
  }
  unitCost() {
    return this._state.unitCost;
  }
  runningCost() {
    return this._state.runningCost;
  }
  movementType() {
    return this._state.movementType;
  }
  documentReference() {
    return this._state.documentReference;
  }
  reason() {
    return this._state.reason;
  }
  occurredAt() {
    return this._state.occurredAt;
  }
  toSnapshot() {
    return { ...this._state };
  }
};

// src/domain/DocumentOrigin.ts
var import_shared3 = require("@app/shared");
var DocumentOrigin = class extends import_shared3.ValueObject {
  constructor(boundedContext, documentType, documentId) {
    super();
    this.boundedContext = boundedContext;
    this.documentType = documentType;
    this.documentId = documentId;
    if (!boundedContext) throw new Error("Bounded context name is required.");
    if (!documentType) throw new Error("Document type is required.");
    if (!documentId) throw new Error("Document ID is required.");
  }
};

// src/domain/StockMovementLine.ts
var StockMovementLine = class {
  constructor(id, _state) {
    this.id = id;
    this._state = _state;
    if (this._state.quantity.amount <= 0) {
      throw new Error("Quantity must be a positive, unsigned value.");
    }
  }
  productId() {
    return this._state.productId;
  }
  quantity() {
    return this._state.quantity;
  }
  unitCost() {
    return this._state.unitCost;
  }
  movementType() {
    return this._state.movementType;
  }
  sourceDimensions() {
    return this._state.sourceDimensions;
  }
  destDimensions() {
    return this._state.destDimensions;
  }
  toSnapshot() {
    return { ...this._state };
  }
};

// src/domain/StockMovementDocument.ts
var StockMovementDocument = class _StockMovementDocument {
  constructor(id, version, isDeleted, createdAt, updatedAt, _state) {
    this.id = id;
    this.version = version;
    this.isDeleted = isDeleted;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this._state = _state;
    this._domainEvents = [];
  }
  tenantId() {
    return this._state.tenantId;
  }
  businessId() {
    return this._state.businessId;
  }
  documentNumber() {
    return this._state.documentNumber;
  }
  origin() {
    return this._state.origin;
  }
  status() {
    return this._state.status;
  }
  performedBy() {
    return this._state.performedBy;
  }
  notes() {
    return this._state.notes;
  }
  lines() {
    return this._state.lines;
  }
  static create(id, tenantId, businessId, documentNumber, origin, performedBy, notes, now) {
    return new _StockMovementDocument(id, 1, false, now, now, {
      tenantId,
      businessId,
      documentNumber,
      origin,
      status: "DRAFT",
      performedBy,
      notes,
      lines: []
    });
  }
  addLine(line) {
    if (this._state.status !== "DRAFT") throw new Error("Cannot modify a finalized document.");
    this._state.lines.push(line);
    this.version++;
  }
  post(now) {
    if (this._state.status !== "DRAFT") throw new Error("Only draft documents can be posted.");
    this._state = { ...this._state, status: "POSTED" };
    this.version++;
  }
  cancel() {
    if (this._state.status !== "DRAFT") throw new Error("Only draft documents can be cancelled.");
    this._state = { ...this._state, status: "CANCELLED" };
    this.version++;
  }
  getDomainEvents() {
    return this._domainEvents;
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
  toSnapshot() {
    return {
      ...this._state,
      lines: [...this._state.lines]
    };
  }
  conflictPolicy() {
    return "Immutable";
  }
};

// src/services/InventoryAvailabilityService.ts
var import_platform2 = require("@app/platform");
var InventoryAvailabilityService = class {
  constructor(stockItemRepo, reservationRepo) {
    this.stockItemRepo = stockItemRepo;
    this.reservationRepo = reservationRepo;
  }
  async getPhysicalQuantity(stockItemId) {
    const stockItem = await this.stockItemRepo.findById(stockItemId);
    if (!stockItem) return new import_platform2.Quantity(0, "pcs", 0);
    return stockItem.quantity();
  }
  async getReservedQuantity(stockItemId, now) {
    return this.reservationRepo.getReservedQuantity(stockItemId, now);
  }
  async getAvailableQuantity(stockItemId, now) {
    const physical = await this.getPhysicalQuantity(stockItemId);
    const reserved = await this.getReservedQuantity(stockItemId, now);
    return physical.subtract(reserved);
  }
  async hasAvailableQuantity(stockItemId, quantity, now) {
    const available = await this.getAvailableQuantity(stockItemId, now);
    return available.amount >= quantity.amount;
  }
};

// src/services/WeightedAverageCostingPolicy.ts
var import_shared4 = require("@app/shared");
var WeightedAverageCostingPolicy = class {
  calculateRunningCost(currentQty, currentWac, receivedQty, receivedUnitCost) {
    const currentTotal = currentQty.amount * currentWac.amount;
    const rcvTotal = receivedQty.amount * receivedUnitCost.amount;
    const nextTotalQty = currentQty.amount + receivedQty.amount;
    if (nextTotalQty <= 0) return receivedUnitCost;
    if (currentWac.currency !== receivedUnitCost.currency) {
      throw new Error("Currency mismatch in costing calculation.");
    }
    const nextAmount = Math.round((currentTotal + rcvTotal) / nextTotalQty);
    return new import_shared4.Money(nextAmount, currentWac.currency);
  }
};

// src/services/InventoryPostingValidator.ts
var import_platform3 = require("@app/platform");
var InventoryPostingValidator = class {
  static validatePosting(stockItem, quantity, direction, settings) {
    const signedQuantity = direction === "IN" ? quantity : new import_platform3.Quantity(-quantity.amount, quantity.unit, quantity.precision);
    const evaluation = NegativeStockPolicy.evaluate(
      stockItem.quantity(),
      signedQuantity,
      settings
    );
    if (evaluation.decision === "BLOCKED") {
      throw new Error(evaluation.message);
    }
  }
};

// src/repositories/InMemoryStockItemRepository.ts
var InMemoryStockItemRepository = class {
  constructor(eventStore, outbox) {
    this.eventStore = eventStore;
    this.outbox = outbox;
    this.items = /* @__PURE__ */ new Map();
  }
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0 && aggregate.version !== expectedVersion) {
      throw new Error("ConcurrencyException");
    }
    for (const existing of this.items.values()) {
      if (existing.id !== aggregate.id && existing.tenantId() === aggregate.tenantId() && existing.productId() === aggregate.productId() && existing.dimensions().toKey() === aggregate.dimensions().toKey()) {
        throw new Error("Duplicate stock item unique constraint violation.");
      }
    }
    this.items.set(aggregate.id, aggregate);
    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map((e) => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: "StockItem",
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
    return this.items.get(id) || null;
  }
  async exists(id) {
    return this.items.has(id);
  }
  async delete(id, tx) {
    this.items.delete(id);
  }
  async findByProductAndDimensions(productId, dimensions) {
    for (const item of this.items.values()) {
      if (item.productId() === productId && item.dimensions().toKey() === dimensions.toKey()) {
        return item;
      }
    }
    return null;
  }
  async findByProduct(productId) {
    return Array.from(this.items.values()).filter((item) => item.productId() === productId);
  }
  async findByLocation(locationId) {
    return Array.from(this.items.values()).filter((item) => item.dimensions().locationId === locationId);
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.items.values());
  }
  async *stream(specification, sort) {
    for (const item of this.items.values()) {
      yield item;
    }
  }
  async count(specification) {
    return this.items.size;
  }
};

// src/repositories/InMemoryInventoryLedgerRepository.ts
var InMemoryInventoryLedgerRepository = class {
  constructor() {
    this.entries = [];
  }
  async save(entry) {
    const exists = this.entries.some((e) => e.id === entry.id);
    if (exists) throw new Error("Ledger entries are read-only facts and cannot be updated.");
    this.entries.push(entry);
  }
  async findLedgerEntries(tenantId, productId) {
    return this.entries.filter((e) => e.tenantId() === tenantId && e.productId() === productId);
  }
};

// src/repositories/InMemoryReservationRepository.ts
var import_platform4 = require("@app/platform");
var InMemoryReservationRepository = class {
  constructor(eventStore, outbox) {
    this.eventStore = eventStore;
    this.outbox = outbox;
    this.reservations = /* @__PURE__ */ new Map();
  }
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0 && aggregate.version !== expectedVersion) {
      throw new Error("ConcurrencyException");
    }
    this.reservations.set(aggregate.id, aggregate);
    const events = aggregate.getDomainEvents();
    if (events.length > 0 && this.eventStore && this.outbox) {
      const storedEvents = events.map((e) => ({
        id: e.id,
        tenantId: aggregate.tenantId(),
        aggregateId: e.aggregateId,
        aggregateType: "Reservation",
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
    return this.reservations.get(id) || null;
  }
  async exists(id) {
    return this.reservations.has(id);
  }
  async delete(id, tx) {
    this.reservations.delete(id);
  }
  async findActiveBySourceDocument(sourceDocumentId) {
    return Array.from(this.reservations.values()).filter(
      (r) => r.sourceDocumentId() === sourceDocumentId && r.status() === "ACTIVE"
    );
  }
  async getReservedQuantity(stockItemId, now) {
    let totalAmount = 0;
    let unit = "pcs";
    let precision = 0;
    for (const r of this.reservations.values()) {
      if (r.stockItemId() === stockItemId && r.status() === "ACTIVE" && !r.isExpired(now)) {
        totalAmount += r.quantity().amount;
        unit = r.quantity().unit;
        precision = r.quantity().precision;
      }
    }
    return new import_platform4.Quantity(totalAmount, unit, precision);
  }
  async findActiveReservations(stockItemId) {
    return Array.from(this.reservations.values()).filter(
      (r) => r.stockItemId() === stockItemId && r.status() === "ACTIVE"
    );
  }
  async findMatching(specification, sort, page) {
    return Array.from(this.reservations.values());
  }
  async *stream(specification, sort) {
    for (const r of this.reservations.values()) {
      yield r;
    }
  }
  async count(specification) {
    return this.reservations.size;
  }
};

// src/use-cases/PostInventoryMovementHandler.ts
var import_platform5 = require("@app/platform");
var import_shared5 = require("@app/shared");
var PostInventoryMovementHandler = class {
  constructor(stockRepo, ledgerRepo, costingPolicy, costBasisProvider, postingPolicy, clock, uow) {
    this.stockRepo = stockRepo;
    this.ledgerRepo = ledgerRepo;
    this.costingPolicy = costingPolicy;
    this.costBasisProvider = costBasisProvider;
    this.postingPolicy = postingPolicy;
    this.clock = clock;
    this.uow = uow;
  }
  async handle(command) {
    const payload = command.payload || command;
    const now = this.clock.currentTime().getTime();
    const origin = new DocumentOrigin(payload.originContext, payload.originDocType, payload.originDocId);
    const document = StockMovementDocument.create(
      payload.documentId,
      payload.tenantId,
      payload.businessId,
      payload.documentNumber,
      origin,
      payload.performedBy,
      payload.notes || null,
      now
    );
    const decision = await this.postingPolicy.evaluate(document);
    if (!decision.canPost) throw new Error(`Posting blocked: ${decision.reason}`);
    await this.uow.execute(async (tx) => {
      for (const item of payload.items) {
        const qty = import_platform5.Quantity.fromDecimal(item.quantity, "pcs", 0);
        const cost = import_shared5.Money.fromDecimal(item.unitCost, "INR");
        const dims = new StockDimensions(item.locationId, item.batchNumber || null);
        const line = new StockMovementLine(crypto.randomUUID(), {
          productId: item.productId,
          quantity: qty,
          unitCost: cost,
          movementType: item.movementType,
          sourceDimensions: null,
          destDimensions: dims
        });
        document.addLine(line);
        let stockItem = await this.stockRepo.findByProductAndDimensions(item.productId, dims);
        if (!stockItem) {
          stockItem = StockItem.create(crypto.randomUUID(), payload.tenantId, item.productId, dims, "pcs", 0, now);
        }
        const isIncrement = ["RECEIPT", "TRANSFER_IN", "ADJUSTMENT_IN", "OPENING_BALANCE", "PRODUCTION_OUTPUT", "RETURN_IN", "COUNT_GAIN"].includes(item.movementType);
        const direction = isIncrement ? "IN" : "OUT";
        InventoryPostingValidator.validatePosting(stockItem, qty, direction, { allowNegativeStock: false });
        const currentQty = stockItem.quantity();
        const currentWac = await this.costBasisProvider.getCurrentCost(item.productId, dims);
        const nextWac = this.costingPolicy.calculateRunningCost(currentQty, currentWac, qty, cost);
        const signedChange = direction === "IN" ? qty : new import_platform5.Quantity(-qty.amount, qty.unit, qty.precision);
        const evalState = NegativeStockPolicy.evaluate(currentQty, signedChange, { allowNegativeStock: false });
        stockItem.adjustStock(signedChange, evalState, now);
        await this.stockRepo.save(stockItem, void 0, tx);
        const ledgerFact = new InventoryLedgerEntry(crypto.randomUUID(), {
          id: crypto.randomUUID(),
          tenantId: payload.tenantId,
          productId: item.productId,
          dimensions: dims,
          quantity: signedChange,
          unitCost: cost,
          runningCost: nextWac,
          movementType: item.movementType,
          documentReference: payload.documentId,
          reason: payload.notes || "Posted movement",
          occurredAt: now
        });
        await this.ledgerRepo.save(ledgerFact);
      }
      document.post(now);
    });
  }
};

// src/commands/PostInventoryMovementCommand.ts
var PostInventoryMovementCommand = class {
  constructor(payload) {
    this.payload = payload;
    this.type = "PostInventoryMovementCommand";
    this.id = crypto.randomUUID();
    this.timestamp = /* @__PURE__ */ new Date();
  }
};

// src/use-cases/GoodsReceiptCompletedHandler.ts
var GoodsReceiptCompletedHandler = class {
  constructor(postMovementHandler, idGenerator) {
    this.postMovementHandler = postMovementHandler;
    this.idGenerator = idGenerator;
  }
  async handle(event, context) {
    const payload = event.payload;
    const movementId = this.idGenerator.generateUuid();
    await this.postMovementHandler.handle(new PostInventoryMovementCommand({
      documentId: movementId,
      tenantId: payload.tenantId,
      businessId: payload.businessId,
      documentNumber: `MOV-${payload.documentNumber}`,
      originContext: "PROCUREMENT",
      originDocType: "GRN",
      originDocId: payload.grnId,
      performedBy: "system",
      notes: `Automated stock receipt for GRN ${payload.documentNumber}`,
      items: payload.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitCost: i.unitCost,
        movementType: "RECEIPT",
        locationId: i.locationId
      }))
    }));
  }
};

// src/domain/StockMovement.ts
var StockMovement = class _StockMovement {
  constructor(id, state, serverId) {
    this.id = id;
    this.state = state;
    this.serverId = serverId;
    this.version = 1;
    this.isDeleted = false;
    this.events = [];
    this.createdAt = Date.now();
    this.updatedAt = Date.now();
  }
  static create(id, state) {
    const movement = new _StockMovement(id, state);
    movement.events.push({
      id: crypto.randomUUID(),
      type: "StockMovementRecorded",
      aggregateId: id,
      aggregateType: "StockMovement",
      context: "Inventory",
      payload: state,
      timestamp: Date.now(),
      version: 1
    });
    return movement;
  }
  getDomainEvents() {
    return this.events;
  }
  clearDomainEvents() {
    this.events = [];
  }
  toSnapshot() {
    return { ...this.state };
  }
  conflictPolicy() {
    return "Immutable";
  }
};

// src/domain/ProductPolicies.ts
var ProductPolicies = class {
  /**
   * Defines whether a product can be archived.
   * e.g., A product cannot be archived if it has active stock > 0.
   */
  static canArchive(currentStock) {
    return currentStock === 0;
  }
  /**
   * Defines whether a product barcode is valid.
   */
  static isValidBarcode(barcode, barcodeType) {
    if (!barcode || barcode.trim() === "") return false;
    return true;
  }
};

// src/domain/InventoryPolicies.ts
var InventoryPolicies = class {
  /**
   * Can stock go negative?
   * In retail, sometimes untracked or generic items can have negative stock,
   * but generally for tracked inventory, it shouldn't be allowed.
   */
  static allowNegativeStock(isTracked) {
    return !isTracked;
  }
  /**
   * Defines whether a stock transfer between locations is allowed.
   */
  static canTransfer(availableQuantity, transferQuantity, isTracked) {
    if (transferQuantity <= 0) return false;
    if (isTracked && availableQuantity < transferQuantity) return false;
    return true;
  }
};

// src/use-cases/ReceiveStock.ts
var import_events = require("@app/events");
var import_uuid = require("uuid");
var ReceiveStock = class {
  constructor(inventoryRepo, productRepo, eventBus) {
    this.inventoryRepo = inventoryRepo;
    this.productRepo = productRepo;
    this.eventBus = eventBus;
  }
  async execute(input) {
    if (input.quantity <= 0) {
      throw new Error("Receive quantity must be strictly positive.");
    }
    const product = await this.productRepo.findById(input.productId, input.businessId);
    if (!product) throw new Error("Product not found");
    const businessTransactionId = `INV-RCV-${(0, import_uuid.v4)()}`;
    const movement = StockMovement.create(crypto.randomUUID(), {
      businessTransactionId,
      productId: input.productId,
      locationId: input.locationId,
      quantity: input.quantity,
      type: "receive",
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      reason: input.reason || "Manual Stock Receipt",
      performedBy: input.userId,
      occurredAt: /* @__PURE__ */ new Date()
    });
    await this.inventoryRepo.recordMovement(movement);
    await this.eventBus.publish(import_events.EVENTS.STOCK_RECEIVED, {
      productId: input.productId,
      locationId: input.locationId,
      quantityReceived: input.quantity,
      businessId: input.businessId,
      userId: input.userId,
      businessTransactionId
    });
    return {
      success: true,
      businessTransactionId
    };
  }
};

// src/use-cases/AdjustStock.ts
var import_events2 = require("@app/events");
var import_uuid2 = require("uuid");
var AdjustStock = class {
  constructor(inventoryRepo, productRepo, eventBus) {
    this.inventoryRepo = inventoryRepo;
    this.productRepo = productRepo;
    this.eventBus = eventBus;
  }
  async execute(input) {
    if (input.quantityAdjusted === 0) {
      throw new Error("Adjustment quantity cannot be zero.");
    }
    if (!input.reason) {
      throw new Error("Reason is required for stock adjustments.");
    }
    const product = await this.productRepo.findById(input.productId, input.businessId);
    if (!product) throw new Error("Product not found");
    const currentStock = await this.inventoryRepo.getStockLevel(input.productId, input.locationId);
    const available = currentStock ? Number(currentStock.availableQuantity) : 0;
    const businessTransactionId = `INV-ADJ-${(0, import_uuid2.v4)()}`;
    const isTracked = product.state.isActive;
    const movement = StockMovement.create(crypto.randomUUID(), {
      businessTransactionId,
      productId: input.productId,
      locationId: input.locationId,
      quantity: input.quantityAdjusted,
      type: "adjustment",
      referenceType: "adjustment_doc",
      reason: input.reason,
      performedBy: input.userId,
      occurredAt: /* @__PURE__ */ new Date()
    }, isTracked, available);
    await this.inventoryRepo.recordMovement(movement);
    await this.eventBus.publish(import_events2.EVENTS.STOCK_ADJUSTED, {
      productId: input.productId,
      locationId: input.locationId,
      quantityAdjusted: input.quantityAdjusted,
      businessId: input.businessId,
      userId: input.userId,
      businessTransactionId
    });
    return {
      success: true,
      businessTransactionId
    };
  }
};

// src/services/InventoryTransactionService.ts
var InventoryTransactionService = class {
  constructor(inventoryRepository) {
    this.inventoryRepository = inventoryRepository;
  }
  /**
   * Generic entry point to record any inventory movement.
   * Handles saving the stock movement log and updating current stock levels within the same transaction.
   */
  async recordMovement(businessId, movements, tx) {
    for (const state of movements) {
      const movement = StockMovement.create(crypto.randomUUID(), state);
      await this.inventoryRepository.recordMovement(movement, tx);
    }
  }
};

// src/domain/Product.ts
var Product = class {
  constructor(data) {
    this.id = data.id;
    this.businessId = data.businessId;
    this.name = data.name;
    this.price = data.price;
    this.costPrice = data.costPrice;
    this.gstPercent = data.gstPercent;
    this.stock = data.stock;
    this.lowStockThreshold = data.lowStockThreshold;
    this.trackInventory = data.trackInventory;
    this.status = data.status;
    this.category = data.category;
    this.productType = data.productType;
    this.unit = data.unit;
    this.allowFractions = data.allowFractions;
    this.sku = data.sku ?? null;
    this.barcode = data.barcode ?? null;
    this.hsnCode = data.hsnCode ?? null;
    this.description = data.description ?? null;
  }
  canFulfill(quantity) {
    if (this.productType === "service") return true;
    if (!this.trackInventory) return true;
    return this.stock >= quantity;
  }
  deductStock(quantity) {
    this.stock -= quantity;
  }
  addStock(quantity) {
    this.stock += quantity;
  }
};

// src/domain/StockMove.ts
var StockMove = class {
  constructor(data) {
    if (data.qty <= 0) {
      throw new Error("Move quantity must be positive");
    }
    if (data.source.id === data.dest.id) {
      throw new Error("Source and destination cannot be the same");
    }
    this.productId = data.productId;
    this.businessId = data.businessId;
    this.qty = data.qty;
    this.source = data.source;
    this.dest = data.dest;
    this.reference = data.reference || "Manual Move";
    this.userId = data.userId;
  }
  // ─── Derived Business Rules ─────────────────────────────────────
  /**
   * How this move affects the product's stock count:
   *  - Positive: stock increases (inbound to INTERNAL)
   *  - Negative: stock decreases (outbound from INTERNAL)
   *  - Zero: internal-to-internal transfer (no net change)
   */
  get stockImpact() {
    const fromInternal = this.source.type === "INTERNAL";
    const toInternal = this.dest.type === "INTERNAL";
    if (fromInternal && !toInternal) return -this.qty;
    if (!fromInternal && toInternal) return this.qty;
    return 0;
  }
  /** Whether this move reduces stock (outbound) */
  get isOutbound() {
    return this.stockImpact < 0;
  }
  /** Whether this move increases stock (inbound) */
  get isInbound() {
    return this.stockImpact > 0;
  }
  /** Whether this is a pure transfer with no stock impact */
  get isTransfer() {
    return this.stockImpact === 0;
  }
};

// src/services/InventoryService.ts
var InventoryService = class {
  constructor(productRepo, inventoryRepo) {
    this.productRepo = productRepo;
    this.inventoryRepo = inventoryRepo;
  }
  /**
   * Adjust stock by a positive or negative amount.
   * Positive → creates SUPPLIER → INTERNAL move
   * Negative → creates INTERNAL → LOSS move
   *
   * Uses domain entities for validation before persisting.
   */
  async adjustStock(businessId, userId, data) {
    const raw = await this.productRepo.findById(data.productId, businessId);
    if (!raw) throw new Error("Product not found");
    const product = this.hydrateProduct(raw);
    const locations = await this.inventoryRepo.getLocations(businessId);
    const internal = locations.find((l) => l.type === "INTERNAL");
    const loss = locations.find((l) => l.type === "LOSS");
    const supplier = locations.find((l) => l.type === "SUPPLIER");
    if (!internal || !loss || !supplier) {
      throw new Error("Required locations (INTERNAL, LOSS, SUPPLIER) not configured for this business");
    }
    const qty = Math.abs(data.change);
    let source;
    let dest;
    if (data.change > 0) {
      source = { id: supplier.id, type: "SUPPLIER", name: supplier.name };
      dest = { id: internal.id, type: "INTERNAL", name: internal.name };
    } else if (data.change < 0) {
      source = { id: internal.id, type: "INTERNAL", name: internal.name };
      dest = { id: loss.id, type: "LOSS", name: loss.name };
    } else {
      throw new Error("Change cannot be zero");
    }
    const move = new StockMove({
      productId: product.id,
      businessId,
      qty,
      source,
      dest,
      reference: data.reason,
      userId
    });
    if (move.isOutbound) {
      if (!product.canFulfill(qty)) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${qty}`
        );
      }
    }
    return await this.inventoryRepo.createMove({
      businessId,
      userId,
      productId: move.productId,
      qty: move.qty,
      sourceLocationId: move.source.id,
      destLocationId: move.dest.id,
      reference: move.reference
    });
  }
  /**
   * Create a stock move between two specific locations.
   * Validates using domain entities before persisting.
   */
  async createMove(businessId, userId, data) {
    const raw = await this.productRepo.findById(data.productId, businessId);
    if (!raw) throw new Error("Product not found");
    const product = this.hydrateProduct(raw);
    const locations = await this.inventoryRepo.getLocations(businessId);
    const sourceLoc = locations.find((l) => l.id === Number(data.sourceLocationId));
    const destLoc = locations.find((l) => l.id === Number(data.destLocationId));
    if (!sourceLoc || !destLoc) {
      throw new Error("Invalid source or destination location");
    }
    const source = { id: sourceLoc.id, type: sourceLoc.type, name: sourceLoc.name };
    const dest = { id: destLoc.id, type: destLoc.type, name: destLoc.name };
    const move = new StockMove({
      productId: product.id,
      businessId,
      qty: data.qty,
      source,
      dest,
      reference: data.reference,
      userId
    });
    if (move.isOutbound && !product.canFulfill(move.qty)) {
      throw new Error(
        `Insufficient stock for move. Available: ${product.stock}`
      );
    }
    return await this.inventoryRepo.createMove({
      businessId,
      userId,
      productId: move.productId,
      qty: move.qty,
      sourceLocationId: move.source.id,
      destLocationId: move.dest.id,
      reference: move.reference
    });
  }
  // ─── Private Helpers ────────────────────────────────────────────
  hydrateProduct(raw) {
    return new Product({
      id: raw.id,
      businessId: raw.business_id,
      name: raw.name,
      price: parseFloat(raw.price),
      costPrice: parseFloat(raw.cost_price || "0"),
      gstPercent: parseFloat(raw.gst_percent || "0"),
      stock: parseInt(raw.stock, 10),
      lowStockThreshold: parseInt(raw.low_stock_threshold || "10", 10),
      trackInventory: raw.track_inventory !== false,
      status: raw.status || "active",
      category: raw.category || "General",
      productType: raw.product_type || "goods",
      unit: raw.unit || "pcs",
      allowFractions: raw.allow_fractions || false,
      sku: raw.sku,
      barcode: raw.barcode,
      hsnCode: raw.hsn_code,
      description: raw.description,
      weight: parseFloat(raw.weight || "0"),
      volume: parseFloat(raw.volume || "0")
    });
  }
};

// src/index.ts
var import_catalog = require("@app/catalog");
var import_catalog2 = require("@app/catalog");
var import_catalog3 = require("@app/catalog");

// src/read-models/ProductInventoryProjection.ts
var import_platform6 = require("@app/platform");
var ProductInventoryProjection = class extends import_platform6.BaseProjection {
  constructor() {
    super("ProductInventoryProjection");
    this.view = /* @__PURE__ */ new Map();
  }
  loadInitialState(products) {
    this.view.clear();
    for (const p of products) {
      this.view.set(p.productId, p);
    }
  }
  async handle(event) {
    const payload = event.payload;
    if (event.type === "CatalogProductCreated") {
      this.view.set(event.metadata.aggregateId, {
        productId: event.metadata.aggregateId,
        name: payload.name,
        sku: payload.sku,
        availableStock: 0,
        reservedStock: 0,
        totalStock: 0,
        status: "OUT_OF_STOCK"
      });
    }
    if (event.type === "StockAdjusted") {
      const [productId] = event.metadata.aggregateId.split("_");
      const state = this.view.get(productId);
      if (state) {
        state.availableStock += payload.adjustment.amount;
        this.recalculateStatus(state);
      }
    }
    if (event.type === "StockReserved") {
      const [productId] = event.metadata.aggregateId.split("_");
      const state = this.view.get(productId);
      if (state) {
        state.availableStock -= payload.amount.amount;
        state.reservedStock += payload.amount.amount;
        this.recalculateStatus(state);
      }
    }
  }
  recalculateStatus(state) {
    state.totalStock = state.availableStock + state.reservedStock;
    if (state.availableStock <= 0) state.status = "OUT_OF_STOCK";
    else if (state.availableStock < 5) state.status = "LOW_STOCK";
    else state.status = "IN_STOCK";
  }
  async rebuild() {
    this.view.clear();
  }
  // Used by the DataGrid
  getAll() {
    return Array.from(this.view.values());
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AdjustStock,
  CreateProduct,
  DocumentOrigin,
  GoodsReceiptCompletedHandler,
  InMemoryInventoryLedgerRepository,
  InMemoryReservationRepository,
  InMemoryStockItemRepository,
  InventoryAvailabilityService,
  InventoryLedgerEntry,
  InventoryPolicies,
  InventoryPostingValidator,
  InventoryService,
  InventoryTransactionService,
  LedgerEntryCreated,
  NegativeStockPolicy,
  NegativeStockWarningRaised,
  PostInventoryMovementCommand,
  PostInventoryMovementHandler,
  ProductAggregate,
  ProductInventoryProjection,
  ProductPolicies,
  ReceiveStock,
  Reservation,
  ReservationCancelled,
  ReservationCreated,
  ReservationExpired,
  ReservationFulfilled,
  ReservationReleased,
  StockAdjusted,
  StockBelowThreshold,
  StockDimensions,
  StockItem,
  StockItemCreated,
  StockMovement,
  StockMovementDocument,
  StockMovementLine,
  UpdateProduct,
  WeightedAverageCostingPolicy
});
