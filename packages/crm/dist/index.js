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
  CustomerAggregate: () => CustomerAggregate,
  CustomerDirectoryProjection: () => CustomerDirectoryProjection,
  CustomerTimelineProjection: () => CustomerTimelineProjection
});
module.exports = __toCommonJS(index_exports);

// src/public/read-models/CustomerDirectoryProjection.ts
var import_platform = require("@app/platform");
var CustomerDirectoryProjection = class extends import_platform.BaseProjection {
  view = /* @__PURE__ */ new Map();
  constructor() {
    super("CustomerDirectoryProjection");
  }
  loadInitialState(customers) {
    this.view.clear();
    for (const c of customers) {
      this.view.set(c.id, c);
    }
  }
  async handle(event) {
    const payload = event.payload;
    const aggId = event.metadata?.aggregateId || event.aggregateId;
    if (event.type === "CustomerCreated") {
      this.view.set(aggId, {
        id: aggId,
        name: `${payload.firstName} ${payload.lastName}`.trim(),
        phone: payload.phone || "",
        email: payload.email || "",
        loyaltyTier: "BRONZE",
        lifetimeValue: 0
      });
    }
    if (event.type === "CustomerProfileUpdated") {
      const entry = this.view.get(aggId);
      if (entry) {
        if (payload.firstName || payload.lastName) {
          const f = payload.firstName ?? entry.name.split(" ")[0];
          const l = payload.lastName ?? entry.name.split(" ").slice(1).join(" ");
          entry.name = `${f} ${l}`.trim();
        }
        if (payload.phone) entry.phone = payload.phone;
        if (payload.email) entry.email = payload.email;
      }
    }
  }
  async rebuild() {
    this.view.clear();
  }
  getAll() {
    return Array.from(this.view.values());
  }
  getById(id) {
    return this.view.get(id);
  }
};

// src/public/read-models/CustomerTimelineProjection.ts
var import_platform2 = require("@app/platform");
var CustomerTimelineProjection = class extends import_platform2.BaseProjection {
  // Map of customerId -> TimelineEntry[]
  view = /* @__PURE__ */ new Map();
  constructor() {
    super("CustomerTimelineProjection");
  }
  async handle(event) {
    const customerId = event.metadata?.aggregateId || event.aggregateId;
    if (!this.view.has(customerId)) {
      this.view.set(customerId, []);
    }
    const timeline = this.view.get(customerId);
    if (event.type === "CustomerNoteAdded") {
      timeline.unshift({
        id: event.metadata?.eventId || event.id,
        timestamp: event.metadata?.timestamp || event.timestamp || Date.now(),
        type: "NOTE",
        title: "Note Added",
        description: event.payload.content
      });
    }
    if (event.type === "CustomerProfileUpdated") {
      timeline.unshift({
        id: event.metadata?.eventId || event.id,
        timestamp: event.metadata?.timestamp || event.timestamp || Date.now(),
        type: "PROFILE_UPDATE",
        title: "Profile Updated",
        description: "Customer information was updated."
      });
    }
  }
  async rebuild() {
    this.view.clear();
  }
  getTimeline(customerId) {
    return this.view.get(customerId) || [];
  }
};

// src/domain/CustomerAggregate.ts
var CustomerAggregate = class _CustomerAggregate {
  constructor(id, state, serverId) {
    this.id = id;
    this.state = state;
    this.serverId = serverId;
    this.createdAt = Date.now();
    this.updatedAt = Date.now();
  }
  id;
  state;
  serverId;
  version = 1;
  isDeleted = false;
  createdAt;
  updatedAt;
  events = [];
  static create(id, state) {
    const customer = new _CustomerAggregate(id, state);
    customer.events.push({
      id: crypto.randomUUID(),
      type: "CustomerCreated",
      aggregateId: id,
      aggregateType: "Customer",
      context: "CRM",
      payload: state,
      timestamp: Date.now(),
      version: 1
    });
    return customer;
  }
  static reconstitute(data) {
    const { id, version, ...state } = data;
    const customer = new _CustomerAggregate(id, state);
    customer.version = version || 1;
    return customer;
  }
  updateProfile(updates) {
    this.state = { ...this.state, ...updates };
    this.updatedAt = Date.now();
    this.events.push({
      id: crypto.randomUUID(),
      type: "CustomerProfileUpdated",
      aggregateId: this.id,
      aggregateType: "Customer",
      context: "CRM",
      payload: updates,
      timestamp: Date.now(),
      version: this.version + 1
    });
    this.version++;
  }
  addNote(content, authorId) {
    this.updatedAt = Date.now();
    this.events.push({
      id: crypto.randomUUID(),
      type: "CustomerNoteAdded",
      aggregateId: this.id,
      aggregateType: "Customer",
      context: "CRM",
      payload: { content, authorId },
      timestamp: Date.now(),
      version: this.version + 1
    });
    this.version++;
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
    return "ClientWins";
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CustomerAggregate,
  CustomerDirectoryProjection,
  CustomerTimelineProjection
});
