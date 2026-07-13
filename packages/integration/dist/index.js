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
  EventRegistry: () => EventRegistry,
  GoodsReceiptCompletedIntegrationEvent: () => GoodsReceiptCompletedIntegrationEvent,
  IntegrationEvent: () => IntegrationEvent,
  IntegrationEventBus: () => IntegrationEventBus
});
module.exports = __toCommonJS(index_exports);

// src/events/IntegrationEvent.ts
var import_shared = require("@app/shared");
var IntegrationEvent = class extends import_shared.DomainEvent {
  constructor(id, eventName, metadata, payload) {
    super(
      eventName,
      metadata.tenantId || "system",
      id,
      new Date(metadata.occurredAt),
      metadata
    );
    this.metadata = metadata;
    this.payload = payload;
  }
  metadata;
  payload;
};

// src/events/PublicEvents.ts
var GoodsReceiptCompletedIntegrationEvent = class extends IntegrationEvent {
  constructor(id, data, correlationId, causationId, tenantId, businessId, occurredAt = Date.now()) {
    super(
      id,
      "GoodsReceiptCompletedIntegrationEvent",
      {
        eventId: id,
        eventType: "GoodsReceiptCompletedIntegrationEvent",
        schemaVersion: 1,
        eventVersion: 1,
        occurredAt,
        tenantId,
        correlationId,
        causationId,
        producer: "procurement",
        aggregateId: data.grnId,
        aggregateType: "GoodsReceiptCompletedIntegrationEvent",
        aggregateVersion: 1,
        timestamp: occurredAt
      },
      data
    );
    this.data = data;
  }
  data;
};

// src/bus/IntegrationEventBus.ts
var IntegrationEventBus = class {
  handlers = /* @__PURE__ */ new Map();
  subscribe(eventType, handler) {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType).push(handler);
  }
  async publish(event) {
    const list = this.handlers.get(event.type) || [];
    for (const handler of list) {
      await handler.handle(event, { message: event });
    }
  }
};

// src/registry/EventRegistry.ts
var EventRegistry = class {
  static entries = /* @__PURE__ */ new Map();
  static register(entry) {
    this.entries.set(entry.eventName, entry);
  }
  static getEntry(eventName) {
    return this.entries.get(eventName) || null;
  }
  static getAllEntries() {
    return Array.from(this.entries.values());
  }
};
EventRegistry.register({
  eventName: "GoodsReceiptCompletedIntegrationEvent",
  producer: "procurement",
  consumers: ["inventory"],
  schemaVersion: 1,
  introducedIn: "v2.0.0",
  deprecated: false,
  replacementEvent: null,
  retention: "Infinite",
  orderingRequired: true,
  idempotent: true,
  documentationUrl: "https://docs.retailos.com/events/procurement/GoodsReceiptCompletedIntegrationEvent"
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EventRegistry,
  GoodsReceiptCompletedIntegrationEvent,
  IntegrationEvent,
  IntegrationEventBus
});
