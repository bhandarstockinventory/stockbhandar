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
  EVENTS: () => EVENTS,
  InMemoryEventBus: () => InMemoryEventBus,
  createAuditOnSaleCompleted: () => createAuditOnSaleCompleted,
  createCRMOnSaleCompleted: () => createCRMOnSaleCompleted,
  createInventoryOnSaleCompleted: () => createInventoryOnSaleCompleted
});
module.exports = __toCommonJS(index_exports);

// src/EventBus.ts
var InMemoryEventBus = class {
  constructor() {
    this.handlers = /* @__PURE__ */ new Map();
  }
  subscribe(event, handler) {
    const existing = this.handlers.get(event) || [];
    existing.push(handler);
    this.handlers.set(event, existing);
  }
  async publish(event, payload) {
    const handlers = this.handlers.get(event) || [];
    for (const handler of handlers) {
      try {
        await handler(payload);
      } catch (err) {
        console.error(`[EventBus] Handler failed for "${event}":`, err);
      }
    }
  }
};

// src/handlers/InventoryOnSaleCompleted.ts
function createInventoryOnSaleCompleted(inventoryRepo) {
  return async (event) => {
    for (const item of event.items) {
      await inventoryRepo.adjustStockDirect(
        event.businessId,
        item.productId,
        -item.quantity,
        `Sold via POS (Sale #${event.saleId})`
      );
    }
  };
}

// src/handlers/CRMOnSaleCompleted.ts
function createCRMOnSaleCompleted(customerRepo) {
  return async (event) => {
    if (event.isCredit && event.customerId) {
      await customerRepo.updateDue(event.customerId, event.businessId, event.total);
    }
  };
}

// src/handlers/AuditOnSaleCompleted.ts
function createAuditOnSaleCompleted(teamRepo) {
  return async function AuditOnSaleCompleted(event) {
    await teamRepo.logActivity(
      event.businessId,
      event.userId,
      "sale_completed",
      "sale",
      event.saleId,
      {
        total: event.total,
        itemCount: event.items.length,
        isCredit: event.isCredit,
        customerId: event.customerId
      },
      null
    );
  };
}

// src/index.ts
var EVENTS = {
  SALE_COMPLETED: "SaleCompleted",
  UNIT_CREATED: "UnitCreated",
  UNIT_UPDATED: "UnitUpdated",
  UNIT_ARCHIVED: "UnitArchived",
  CATEGORY_CREATED: "CategoryCreated",
  CATEGORY_UPDATED: "CategoryUpdated",
  CATEGORY_ARCHIVED: "CategoryArchived",
  BRAND_CREATED: "BrandCreated",
  BRAND_UPDATED: "BrandUpdated",
  BRAND_ARCHIVED: "BrandArchived",
  TAXRATE_CREATED: "TaxRateCreated",
  TAXRATE_UPDATED: "TaxRateUpdated",
  TAXRATE_ARCHIVED: "TaxRateArchived",
  PRICELIST_CREATED: "PriceListCreated",
  PRICELIST_UPDATED: "PriceListUpdated",
  PRICELIST_ARCHIVED: "PriceListArchived",
  PRODUCT_CREATED: "ProductCreated",
  PRODUCT_UPDATED: "ProductUpdated",
  PRODUCT_ARCHIVED: "ProductArchived",
  STOCK_RECEIVED: "StockReceived",
  STOCK_ADJUSTED: "StockAdjusted"
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EVENTS,
  InMemoryEventBus,
  createAuditOnSaleCompleted,
  createCRMOnSaleCompleted,
  createInventoryOnSaleCompleted
});
