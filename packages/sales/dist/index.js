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
  AddItemToSaleHandler: () => AddItemToSaleHandler,
  ApplyDiscountHandler: () => ApplyDiscountHandler,
  CompleteSaleHandler: () => CompleteSaleHandler,
  ConsolePrinterAdapter: () => ConsolePrinterAdapter,
  POSCatalogProjection: () => POSCatalogProjection,
  ReceiptHandler: () => ReceiptHandler,
  Sale: () => Sale,
  SalesSummaryProjection: () => SalesSummaryProjection,
  StartSaleHandler: () => StartSaleHandler,
  SyncStatusProjection: () => SyncStatusProjection,
  TopProductsProjection: () => TopProductsProjection
});
module.exports = __toCommonJS(index_exports);

// src/domain/Sale.ts
var import_platform = require("@app/platform");
var Sale = class _Sale {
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
  static draft(id, terminalId, userId) {
    const sale = new _Sale(id, {
      terminalId,
      userId,
      status: "DRAFT",
      items: [],
      totals: {
        subtotal: import_platform.Money.fromDecimal(0),
        discountTotal: import_platform.Money.fromDecimal(0),
        taxTotal: import_platform.Money.fromDecimal(0),
        grandTotal: import_platform.Money.fromDecimal(0)
      },
      payments: []
    });
    sale.events.push({
      id: crypto.randomUUID(),
      type: "SaleDraftCreated",
      aggregateId: id,
      aggregateType: "Sale",
      context: "Sales",
      payload: { terminalId, userId },
      timestamp: Date.now(),
      version: 1
    });
    return sale;
  }
  updateFromPipeline(items, totals) {
    this.ensureNotImmutable();
    this.state.items = items;
    this.state.totals = totals;
    this.incrementVersion();
  }
  addPayment(payment) {
    this.ensureNotImmutable();
    this.state.payments.push(payment);
    this.incrementVersion();
    this.events.push({
      id: crypto.randomUUID(),
      type: "PaymentAddedToSale",
      aggregateId: this.id,
      aggregateType: "Sale",
      context: "Sales",
      payload: { payment },
      timestamp: Date.now(),
      version: this.version
    });
  }
  suspend() {
    this.ensureNotImmutable();
    this.state.status = "SUSPENDED";
    this.incrementVersion();
    this.events.push({
      id: crypto.randomUUID(),
      type: "SaleSuspended",
      aggregateId: this.id,
      aggregateType: "Sale",
      context: "Sales",
      payload: {},
      timestamp: Date.now(),
      version: this.version
    });
  }
  complete() {
    this.ensureNotImmutable();
    const getAmount = (m) => m?.toDecimal ? m.toDecimal() : m?.amount ?? Number(m);
    const totalPaid = this.state.payments.reduce((sum, p) => sum + getAmount(p.amount), 0);
    if (totalPaid < getAmount(this.state.totals.grandTotal)) {
      throw new Error("Cannot complete sale: Not fully paid.");
    }
    this.state.status = "COMPLETED";
    this.incrementVersion();
    this.events.push({
      id: crypto.randomUUID(),
      type: "SaleCompleted",
      aggregateId: this.id,
      aggregateType: "Sale",
      context: "Sales",
      payload: {
        totals: this.state.totals,
        payments: this.state.payments,
        items: this.state.items
      },
      timestamp: Date.now(),
      version: this.version
    });
  }
  ensureNotImmutable() {
    if (this.state.status === "COMPLETED" || this.state.status === "VOIDED" || this.state.status === "RETURNED") {
      throw new Error(`Sale is immutable in status: ${this.state.status}`);
    }
  }
  incrementVersion() {
    this.version++;
    this.updatedAt = Date.now();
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

// src/handlers/SaleHandlers.ts
var import_platform2 = require("@app/platform");
var StartSaleHandler = class {
  constructor(repo) {
    this.repo = repo;
  }
  async execute(command) {
    const id = crypto.randomUUID();
    const sale = Sale.draft(id, command.payload.terminalId, command.payload.userId);
    await this.repo.save(sale);
    return id;
  }
};
var AddItemToSaleHandler = class {
  constructor(repo) {
    this.repo = repo;
  }
  async execute(command) {
    const sale = await this.repo.findById(command.payload.saleId);
    if (!sale) throw new Error("Sale not found");
    const items = [...sale.state.items];
    const existing = items.find((i) => i.lineItemId === command.payload.productId);
    if (existing) {
      const e = existing;
      e.quantity += command.payload.quantity;
      e.lineTotal = { ...e.lineTotal, amount: e.quantity * e.unitPrice.amount };
      e.finalLineTotal = e.lineTotal;
    } else {
      items.push({
        lineItemId: command.payload.productId,
        quantity: command.payload.quantity,
        unitPrice: { amount: command.payload.price, currency: "INR", precision: 2 },
        lineTotal: { amount: command.payload.quantity * command.payload.price, currency: "INR", precision: 2 },
        discountAmount: { amount: 0, currency: "INR", precision: 2 },
        taxes: [],
        taxTotal: { amount: 0, currency: "INR", precision: 2 },
        finalLineTotal: { amount: command.payload.quantity * command.payload.price, currency: "INR", precision: 2 }
      });
    }
    const subtotal = items.reduce((acc, i) => acc + i.finalLineTotal.amount, 0);
    const totals = {
      subtotal: new import_platform2.Money(subtotal, "INR", 2),
      discountTotal: sale.state.totals.discountTotal,
      taxTotal: new import_platform2.Money(0, "INR", 2),
      grandTotal: new import_platform2.Money(subtotal - sale.state.totals.discountTotal.amount, "INR", 2)
    };
    sale.updateFromPipeline(items, totals);
    await this.repo.save(sale);
    return sale.state;
  }
};
var ApplyDiscountHandler = class {
  constructor(repo) {
    this.repo = repo;
  }
  async execute(command) {
    const sale = await this.repo.findById(command.payload.saleId);
    if (!sale) throw new Error("Sale not found");
    const discountAmount = command.payload.amount;
    const subtotal = sale.state.totals.subtotal.amount;
    const totals = {
      ...sale.state.totals,
      discountTotal: new import_platform2.Money(discountAmount, "INR", 2),
      grandTotal: new import_platform2.Money(subtotal - discountAmount, "INR", 2)
    };
    sale.updateFromPipeline(sale.state.items, totals);
    await this.repo.save(sale);
    return sale.state;
  }
};
var CompleteSaleHandler = class {
  constructor(repo) {
    this.repo = repo;
  }
  async execute(command) {
    const sale = await this.repo.findById(command.payload.saleId);
    if (!sale) throw new Error("Sale not found");
    for (const payment of command.payload.payments) {
      sale.addPayment({
        ...payment,
        amount: {
          amount: payment.amount,
          currency: "INR",
          precision: 2
        }
      });
    }
    sale.complete();
    await this.repo.save(sale);
  }
};

// src/handlers/ReceiptHandler.ts
var ConsolePrinterAdapter = class {
  async getStatus() {
    return "ONLINE";
  }
  async printReceipt(content) {
    console.log(`
=========================================
          RECEIPT PRINT JOB
=========================================
${content}
=========================================
`);
  }
};
var ReceiptHandler = class {
  constructor() {
    this.printer = new ConsolePrinterAdapter();
  }
  async handle(event) {
    if (event.type === "ReceiptRequested" || event.type === "SaleCompleted") {
      const saleId = event.payload.id || event.aggregateId;
      const total = event.payload.totals?.grandTotal?.amount || event.payload.totals?.grandTotal || 0;
      const content = `
Sale ID: ${saleId}
Date: ${(/* @__PURE__ */ new Date()).toLocaleString()}
-----------------------------------------
TOTAL: \u20B9${total}
-----------------------------------------
Thank you for your purchase!
      `;
      await this.printer.printReceipt(content);
    }
  }
};

// src/read-models/POSCatalogProjection.ts
var import_platform3 = require("@app/platform");
var POSCatalogProjection = class extends import_platform3.BaseProjection {
  constructor() {
    super("POSCatalogProjection");
    this.products = /* @__PURE__ */ new Map();
  }
  loadInitialState(products) {
    this.products.clear();
    for (const p of products) {
      this.products.set(p.id, p);
    }
  }
  async handle(event) {
    if (event.type === "CatalogProductCreated") {
      const id = event.aggregateId || event.payload.id || event.payload.productId;
      this.products.set(id, {
        id,
        name: event.payload.name,
        price: event.payload.prices?.[0]?.price || 0,
        availableStock: 0,
        barcode: event.payload.barcodes?.[0]?.barcode
      });
    } else if (event.type === "CatalogProductUpdated") {
      const product = this.products.get(event.aggregateId);
      if (product) {
        product.name = event.payload.name || product.name;
      }
    } else if (event.type === "StockAdjusted" || event.type === "StockReceived") {
      const product = this.products.get(event.payload.productId);
      if (product) {
        if (event.type === "StockAdjusted") {
          product.availableStock += event.payload.quantityAdjusted || 0;
        } else {
          product.availableStock += event.payload.quantityReceived || 0;
        }
      }
    } else if (event.type === "SaleCompleted") {
      for (const item of event.payload.items || []) {
        const product = this.products.get(item.productId || item.lineItemId);
        if (product) {
          product.availableStock -= item.quantity;
        }
      }
    }
  }
  getAll() {
    return Array.from(this.products.values());
  }
  getById(id) {
    return this.products.get(id);
  }
  search(query) {
    const lowerQuery = query.toLowerCase();
    return this.getAll().filter(
      (p) => p.name.toLowerCase().includes(lowerQuery) || p.barcode && p.barcode.includes(query)
    );
  }
  async rebuild() {
    this.products.clear();
  }
};

// src/read-models/DashboardProjections.ts
var import_platform4 = require("@app/platform");
var SalesSummaryProjection = class extends import_platform4.BaseProjection {
  constructor() {
    super("SalesSummaryProjection");
    this.summary = { todaysSales: 0, todaysOrders: 0, lowStockCount: 0 };
  }
  async handle(event) {
    if (event.type === "SaleCompleted") {
      this.summary.todaysOrders++;
      this.summary.todaysSales += event.payload.totals?.grandTotal?.amount || event.payload.totals?.grandTotal || 0;
    }
  }
  async rebuild() {
    this.summary = { todaysSales: 0, todaysOrders: 0, lowStockCount: 0 };
  }
  getSummary() {
    return this.summary;
  }
};
var TopProductsProjection = class extends import_platform4.BaseProjection {
  constructor() {
    super("TopProductsProjection");
    this.productSales = /* @__PURE__ */ new Map();
  }
  async handle(event) {
    if (event.type === "SaleCompleted") {
      const items = event.payload.totals?.items || event.payload.items || [];
      for (const item of items) {
        const existing = this.productSales.get(item.productId) || { name: item.name || item.productId, quantity: 0 };
        existing.quantity += item.quantity;
        this.productSales.set(item.productId, existing);
      }
    }
  }
  async rebuild() {
    this.productSales.clear();
  }
  getTopProducts(limit = 5) {
    return Array.from(this.productSales.values()).sort((a, b) => b.quantity - a.quantity).slice(0, limit);
  }
};
var SyncStatusProjection = class extends import_platform4.BaseProjection {
  constructor() {
    super("SyncStatusProjection");
    this.status = {
      isOnline: true,
      pendingEvents: 0,
      lastSync: Date.now()
    };
  }
  async handle(event) {
    if (event.type === "NetworkStatusChanged") {
      this.status.isOnline = event.payload.isOnline;
    } else if (event.type === "SyncCompleted") {
      this.status.lastSync = Date.now();
      this.status.pendingEvents = 0;
    } else if (event.type === "EventQueued") {
      this.status.pendingEvents++;
    }
  }
  async rebuild() {
    this.status = {
      isOnline: true,
      pendingEvents: 0,
      lastSync: Date.now()
    };
  }
  getStatus() {
    return this.status;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AddItemToSaleHandler,
  ApplyDiscountHandler,
  CompleteSaleHandler,
  ConsolePrinterAdapter,
  POSCatalogProjection,
  ReceiptHandler,
  Sale,
  SalesSummaryProjection,
  StartSaleHandler,
  SyncStatusProjection,
  TopProductsProjection
});
