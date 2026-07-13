"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except2, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except2)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// ../../node_modules/.pnpm/fastify-plugin@4.5.1/node_modules/fastify-plugin/lib/getPluginName.js
var require_getPluginName = __commonJS({
  "../../node_modules/.pnpm/fastify-plugin@4.5.1/node_modules/fastify-plugin/lib/getPluginName.js"(exports2, module2) {
    "use strict";
    var fpStackTracePattern = /at\s{1}(?:.*\.)?plugin\s{1}.*\n\s*(.*)/;
    var fileNamePattern = /(\w*(\.\w*)*)\..*/;
    module2.exports = function getPluginName(fn) {
      if (fn.name.length > 0) return fn.name;
      const stackTraceLimit = Error.stackTraceLimit;
      Error.stackTraceLimit = 10;
      try {
        throw new Error("anonymous function");
      } catch (e) {
        Error.stackTraceLimit = stackTraceLimit;
        return extractPluginName(e.stack);
      }
    };
    function extractPluginName(stack) {
      const m = stack.match(fpStackTracePattern);
      return m ? m[1].split(/[/\\]/).slice(-1)[0].match(fileNamePattern)[1] : "anonymous";
    }
    module2.exports.extractPluginName = extractPluginName;
  }
});

// ../../node_modules/.pnpm/fastify-plugin@4.5.1/node_modules/fastify-plugin/lib/toCamelCase.js
var require_toCamelCase = __commonJS({
  "../../node_modules/.pnpm/fastify-plugin@4.5.1/node_modules/fastify-plugin/lib/toCamelCase.js"(exports2, module2) {
    "use strict";
    module2.exports = function toCamelCase2(name) {
      if (name[0] === "@") {
        name = name.slice(1).replace("/", "-");
      }
      const newName = name.replace(/-(.)/g, function(match, g1) {
        return g1.toUpperCase();
      });
      return newName;
    };
  }
});

// ../../node_modules/.pnpm/fastify-plugin@4.5.1/node_modules/fastify-plugin/plugin.js
var require_plugin = __commonJS({
  "../../node_modules/.pnpm/fastify-plugin@4.5.1/node_modules/fastify-plugin/plugin.js"(exports2, module2) {
    "use strict";
    var getPluginName = require_getPluginName();
    var toCamelCase2 = require_toCamelCase();
    var count = 0;
    function plugin(fn, options = {}) {
      let autoName = false;
      if (typeof fn.default !== "undefined") {
        fn = fn.default;
      }
      if (typeof fn !== "function") {
        throw new TypeError(
          `fastify-plugin expects a function, instead got a '${typeof fn}'`
        );
      }
      if (typeof options === "string") {
        options = {
          fastify: options
        };
      }
      if (typeof options !== "object" || Array.isArray(options) || options === null) {
        throw new TypeError("The options object should be an object");
      }
      if (options.fastify !== void 0 && typeof options.fastify !== "string") {
        throw new TypeError(`fastify-plugin expects a version string, instead got '${typeof options.fastify}'`);
      }
      if (!options.name) {
        autoName = true;
        options.name = getPluginName(fn) + "-auto-" + count++;
      }
      fn[/* @__PURE__ */ Symbol.for("skip-override")] = options.encapsulate !== true;
      fn[/* @__PURE__ */ Symbol.for("fastify.display-name")] = options.name;
      fn[/* @__PURE__ */ Symbol.for("plugin-meta")] = options;
      if (!fn.default) {
        fn.default = fn;
      }
      const camelCase = toCamelCase2(options.name);
      if (!autoName && !fn[camelCase]) {
        fn[camelCase] = fn;
      }
      return fn;
    }
    module2.exports = plugin;
    module2.exports.default = plugin;
    module2.exports.fastifyPlugin = plugin;
  }
});

// ../../packages/shared/src/ddd/Entity.ts
var init_Entity = __esm({
  "../../packages/shared/src/ddd/Entity.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/ddd/AggregateRoot.ts
var init_AggregateRoot = __esm({
  "../../packages/shared/src/ddd/AggregateRoot.ts"() {
    "use strict";
    init_Entity();
  }
});

// ../../packages/shared/src/ddd/ValueObject.ts
var ValueObject;
var init_ValueObject = __esm({
  "../../packages/shared/src/ddd/ValueObject.ts"() {
    "use strict";
    ValueObject = class _ValueObject {
      equals(other) {
        if (other === null || other === void 0) {
          return false;
        }
        if (Object.getPrototypeOf(this) !== Object.getPrototypeOf(other)) {
          return false;
        }
        return this.deepEquals(this, other);
      }
      deepEquals(obj1, obj2) {
        if (obj1 === obj2) {
          return true;
        }
        if (typeof obj1 !== "object" || obj1 === null || typeof obj2 !== "object" || obj2 === null) {
          return false;
        }
        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);
        if (keys1.length !== keys2.length) {
          return false;
        }
        for (const key of keys1) {
          if (!keys2.includes(key)) {
            return false;
          }
          const val1 = obj1[key];
          const val2 = obj2[key];
          if (val1 instanceof _ValueObject && val2 instanceof _ValueObject) {
            if (!val1.equals(val2)) return false;
          } else {
            if (!this.deepEquals(val1, val2)) {
              return false;
            }
          }
        }
        return true;
      }
    };
  }
});

// ../../packages/shared/src/ddd/DomainError.ts
var init_DomainError = __esm({
  "../../packages/shared/src/ddd/DomainError.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/functional/Result.ts
var init_Result = __esm({
  "../../packages/shared/src/functional/Result.ts"() {
    "use strict";
    init_DomainError();
  }
});

// ../../packages/shared/src/functional/Maybe.ts
var init_Maybe = __esm({
  "../../packages/shared/src/functional/Maybe.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/messaging/Message.ts
var init_Message = __esm({
  "../../packages/shared/src/messaging/Message.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/messaging/Command.ts
var init_Command = __esm({
  "../../packages/shared/src/messaging/Command.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/messaging/Query.ts
var init_Query = __esm({
  "../../packages/shared/src/messaging/Query.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/messaging/DomainEvent.ts
var DomainEvent;
var init_DomainEvent = __esm({
  "../../packages/shared/src/messaging/DomainEvent.ts"() {
    "use strict";
    DomainEvent = class {
      constructor(eventName, aggregateId, id, timestamp2 = /* @__PURE__ */ new Date(), metadata = {
        eventId: id,
        aggregateId,
        aggregateType: "Unknown",
        aggregateVersion: 1,
        correlationId: id,
        causationId: id,
        timestamp: timestamp2.getTime()
      }) {
        this.eventName = eventName;
        this.aggregateId = aggregateId;
        this.id = id;
        this.timestamp = timestamp2;
        this.metadata = metadata;
        // Initialized to self for backward compatibility with legacy .payload property queries
        this.payload = this;
        if (!eventName || eventName.trim() === "") {
          throw new Error("Event name cannot be empty");
        }
        if (!aggregateId || aggregateId.trim() === "") {
          throw new Error("Aggregate ID cannot be empty");
        }
        if (!id || id.trim() === "") {
          throw new Error("Event ID cannot be empty");
        }
      }
      get eventId() {
        return this.id;
      }
      get occurredAt() {
        return this.timestamp;
      }
      get type() {
        return this.eventName;
      }
    };
  }
});

// ../../packages/shared/src/primitives/Money.ts
var Money;
var init_Money = __esm({
  "../../packages/shared/src/primitives/Money.ts"() {
    "use strict";
    init_ValueObject();
    Money = class _Money extends ValueObject {
      constructor(amount, currency = "INR", precision = 4) {
        super();
        if (!Number.isInteger(amount)) {
          throw new Error("Money amount must be represented as an integer (e.g. cents).");
        }
        if (!currency || currency.trim() === "") {
          throw new Error("Money currency code cannot be empty");
        }
        this.amount = amount;
        this.currency = currency.toUpperCase();
        this.precision = precision;
        Object.freeze(this);
      }
      static fromDecimal(value, currency = "INR", precision = 4) {
        const factor = Math.pow(10, precision);
        return new _Money(Math.round(value * factor), currency, precision);
      }
      static fromMinorUnits(amount, currency = "INR", precision = 4) {
        return new _Money(amount, currency, precision);
      }
      toDecimal() {
        const factor = Math.pow(10, this.precision);
        return this.amount / factor;
      }
      add(other) {
        if (this.currency !== other.currency) throw new Error("Currency mismatch");
        return new _Money(this.amount + other.amount, this.currency, this.precision);
      }
      subtract(other) {
        if (this.currency !== other.currency) throw new Error("Currency mismatch");
        return new _Money(this.amount - other.amount, this.currency, this.precision);
      }
      multiply(multiplier) {
        return new _Money(Math.round(this.amount * multiplier), this.currency, this.precision);
      }
      equals(other) {
        if (!other) return false;
        return this.amount === other.amount && this.currency === other.currency && this.precision === other.precision;
      }
    };
  }
});

// ../../packages/shared/src/primitives/Quantity.ts
var init_Quantity = __esm({
  "../../packages/shared/src/primitives/Quantity.ts"() {
    "use strict";
    init_ValueObject();
  }
});

// ../../packages/shared/src/primitives/Percentage.ts
var init_Percentage = __esm({
  "../../packages/shared/src/primitives/Percentage.ts"() {
    "use strict";
    init_ValueObject();
  }
});

// ../../packages/shared/src/primitives/Contact.ts
var import_zod;
var init_Contact = __esm({
  "../../packages/shared/src/primitives/Contact.ts"() {
    "use strict";
    init_ValueObject();
    import_zod = require("zod");
  }
});

// ../../packages/shared/src/utils/UuidUtils.ts
var init_UuidUtils = __esm({
  "../../packages/shared/src/utils/UuidUtils.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/utils/DateUtils.ts
var init_DateUtils = __esm({
  "../../packages/shared/src/utils/DateUtils.ts"() {
    "use strict";
  }
});

// ../../packages/shared/src/value-objects/Permission.ts
var init_Permission = __esm({
  "../../packages/shared/src/value-objects/Permission.ts"() {
    "use strict";
    init_ValueObject();
  }
});

// ../../packages/shared/src/value-objects/Role.ts
var init_Role = __esm({
  "../../packages/shared/src/value-objects/Role.ts"() {
    "use strict";
    init_ValueObject();
  }
});

// ../../packages/shared/src/value-objects/Keys.ts
var init_Keys = __esm({
  "../../packages/shared/src/value-objects/Keys.ts"() {
    "use strict";
    init_ValueObject();
  }
});

// ../../packages/shared/src/index.ts
var init_src = __esm({
  "../../packages/shared/src/index.ts"() {
    "use strict";
    init_Entity();
    init_AggregateRoot();
    init_ValueObject();
    init_DomainError();
    init_Result();
    init_Maybe();
    init_Message();
    init_Command();
    init_Query();
    init_DomainEvent();
    init_Money();
    init_Quantity();
    init_Percentage();
    init_Contact();
    init_UuidUtils();
    init_DateUtils();
    init_Permission();
    init_Role();
    init_Keys();
  }
});

// ../../packages/procurement/src/events/ProcurementEvents.ts
function createMetadata(aggregateId, eventId, aggregateType, version2) {
  return {
    eventId,
    aggregateId,
    aggregateType,
    aggregateVersion: version2,
    correlationId: eventId,
    causationId: eventId,
    timestamp: Date.now(),
    schemaVersion: 1,
    eventVersion: 1,
    producedBy: "procurement"
  };
}
var SupplierCreated, SupplierLiabilityRecorded, SupplierPaymentRecorded, PurchaseOrderCreated, PurchaseOrderLineAdded, PurchaseOrderApproved, PurchaseOrderReceiptRecorded, PurchaseOrderCancelled, GoodsReceiptNoteCreated, GoodsReceiptNoteLineAdded, GoodsReceiptNoteReceived, GoodsReceiptNoteInspected, GoodsReceiptCompleted;
var init_ProcurementEvents = __esm({
  "../../packages/procurement/src/events/ProcurementEvents.ts"() {
    "use strict";
    init_src();
    SupplierCreated = class extends DomainEvent {
      constructor(id, tenantId, name, eventId) {
        super("SupplierCreated", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "Supplier", 1));
        this.tenantId = tenantId;
        this.name = name;
      }
    };
    SupplierLiabilityRecorded = class extends DomainEvent {
      constructor(id, amountDecimal, referenceId, eventId) {
        super("SupplierLiabilityRecorded", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "Supplier", 1));
        this.amountDecimal = amountDecimal;
        this.referenceId = referenceId;
      }
    };
    SupplierPaymentRecorded = class extends DomainEvent {
      constructor(id, amountDecimal, referenceId, eventId) {
        super("SupplierPaymentRecorded", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "Supplier", 1));
        this.amountDecimal = amountDecimal;
        this.referenceId = referenceId;
      }
    };
    PurchaseOrderCreated = class extends DomainEvent {
      constructor(id, tenantId, supplierId, documentNumber, eventId) {
        super("PurchaseOrderCreated", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "PurchaseOrder", 1));
        this.tenantId = tenantId;
        this.supplierId = supplierId;
        this.documentNumber = documentNumber;
      }
    };
    PurchaseOrderLineAdded = class extends DomainEvent {
      constructor(id, lineId, productId, quantityDecimal, unitCostDecimal, eventId) {
        super("PurchaseOrderLineAdded", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "PurchaseOrder", 1));
        this.lineId = lineId;
        this.productId = productId;
        this.quantityDecimal = quantityDecimal;
        this.unitCostDecimal = unitCostDecimal;
      }
    };
    PurchaseOrderApproved = class extends DomainEvent {
      constructor(id, eventId) {
        super("PurchaseOrderApproved", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "PurchaseOrder", 1));
      }
    };
    PurchaseOrderReceiptRecorded = class extends DomainEvent {
      constructor(id, items, eventId) {
        super("PurchaseOrderReceiptRecorded", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "PurchaseOrder", 1));
        this.items = items;
      }
    };
    PurchaseOrderCancelled = class extends DomainEvent {
      constructor(id, eventId) {
        super("PurchaseOrderCancelled", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "PurchaseOrder", 1));
      }
    };
    GoodsReceiptNoteCreated = class extends DomainEvent {
      constructor(id, tenantId, supplierId, documentNumber, eventId) {
        super("GoodsReceiptNoteCreated", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "GoodsReceiptNote", 1));
        this.tenantId = tenantId;
        this.supplierId = supplierId;
        this.documentNumber = documentNumber;
      }
    };
    GoodsReceiptNoteLineAdded = class extends DomainEvent {
      constructor(id, lineId, productId, quantityDecimal, unitCostDecimal, eventId) {
        super("GoodsReceiptNoteLineAdded", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "GoodsReceiptNote", 1));
        this.lineId = lineId;
        this.productId = productId;
        this.quantityDecimal = quantityDecimal;
        this.unitCostDecimal = unitCostDecimal;
      }
    };
    GoodsReceiptNoteReceived = class extends DomainEvent {
      constructor(id, eventId) {
        super("GoodsReceiptNoteReceived", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "GoodsReceiptNote", 1));
      }
    };
    GoodsReceiptNoteInspected = class extends DomainEvent {
      constructor(id, itemInspections, eventId) {
        super("GoodsReceiptNoteInspected", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "GoodsReceiptNote", 1));
        this.itemInspections = itemInspections;
      }
    };
    GoodsReceiptCompleted = class extends DomainEvent {
      constructor(id, grnId, supplierId, totalValueDecimal, purchaseOrderId, businessId, tenantId, documentNumber, items, eventId) {
        super("GoodsReceiptCompleted", id, eventId, /* @__PURE__ */ new Date(), createMetadata(id, eventId, "GoodsReceiptNote", 1));
        this.grnId = grnId;
        this.supplierId = supplierId;
        this.totalValueDecimal = totalValueDecimal;
        this.purchaseOrderId = purchaseOrderId;
        this.businessId = businessId;
        this.tenantId = tenantId;
        this.documentNumber = documentNumber;
        this.items = items;
      }
    };
  }
});

// ../../packages/procurement/src/domain/Exceptions.ts
var SupplierNotFoundException, PurchaseOrderNotFoundException, InvalidPurchaseOrderStateException, GoodsReceiptAlreadyCompletedException, DuplicateProductLineException, OverReceiveQuantityException, NegativeSupplierBalanceException;
var init_Exceptions = __esm({
  "../../packages/procurement/src/domain/Exceptions.ts"() {
    "use strict";
    SupplierNotFoundException = class extends Error {
      constructor(supplierId) {
        super(`Supplier with ID ${supplierId} not found.`);
        this.supplierId = supplierId;
        this.name = "SupplierNotFoundException";
      }
    };
    PurchaseOrderNotFoundException = class extends Error {
      constructor(purchaseOrderId) {
        super(`Purchase order with ID ${purchaseOrderId} not found.`);
        this.purchaseOrderId = purchaseOrderId;
        this.name = "PurchaseOrderNotFoundException";
      }
    };
    InvalidPurchaseOrderStateException = class extends Error {
      constructor(documentNumber, status, message) {
        super(message);
        this.documentNumber = documentNumber;
        this.status = status;
        this.name = "InvalidPurchaseOrderStateException";
      }
    };
    GoodsReceiptAlreadyCompletedException = class extends Error {
      constructor(grnId) {
        super(`Goods receipt note ${grnId} is already completed.`);
        this.grnId = grnId;
        this.name = "GoodsReceiptAlreadyCompletedException";
      }
    };
    DuplicateProductLineException = class extends Error {
      constructor(productId) {
        super(`Product ${productId} already exists in lines. Duplicate lines are merged automatically in PO but disallowed in GRN.`);
        this.productId = productId;
        this.name = "DuplicateProductLineException";
      }
    };
    OverReceiveQuantityException = class extends Error {
      constructor(productId, received, limit) {
        super(`Cannot receive quantity ${received} for product ${productId} exceeding order limit of ${limit}.`);
        this.productId = productId;
        this.received = received;
        this.limit = limit;
        this.name = "OverReceiveQuantityException";
      }
    };
    NegativeSupplierBalanceException = class extends Error {
      constructor(supplierId, balanceDecimal) {
        super(`Supplier ${supplierId} has negative payable balance: ${balanceDecimal}.`);
        this.supplierId = supplierId;
        this.balanceDecimal = balanceDecimal;
        this.name = "NegativeSupplierBalanceException";
      }
    };
  }
});

// ../../packages/procurement/src/domain/Supplier.ts
var Supplier;
var init_Supplier = __esm({
  "../../packages/procurement/src/domain/Supplier.ts"() {
    "use strict";
    init_src();
    init_ProcurementEvents();
    init_Exceptions();
    Supplier = class _Supplier {
      constructor(id, version2, isDeleted, createdAt, updatedAt, _state) {
        this.id = id;
        this.version = version2;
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
      name() {
        return this._state.name;
      }
      contactName() {
        return this._state.contactName;
      }
      phone() {
        return this._state.phone;
      }
      email() {
        return this._state.email;
      }
      isActive() {
        return this._state.isActive;
      }
      cachedPayableBalance() {
        return this._state.cachedPayableBalance;
      }
      static create(id, tenantId, businessId, name, contactName, phone, email, eventId, now) {
        const supplier = new _Supplier(id, 1, false, now, now, {
          tenantId,
          businessId,
          name,
          contactName,
          phone,
          email,
          isActive: true,
          cachedPayableBalance: Money.fromMinorUnits(0, "INR")
        });
        supplier._domainEvents.push(new SupplierCreated(id, tenantId, name, eventId));
        return supplier;
      }
      recordLiability(referenceId, amount, eventId, now) {
        if (amount.amount <= 0) throw new Error("Liability amount must be positive.");
        this._state = {
          ...this._state,
          cachedPayableBalance: this._state.cachedPayableBalance.add(amount)
        };
        this.version++;
        this._domainEvents.push(new SupplierLiabilityRecorded(this.id, amount.toDecimal(), referenceId, eventId));
      }
      recordPayment(referenceId, amount, eventId, now) {
        if (amount.amount <= 0) throw new Error("Payment amount must be positive.");
        const nextBalance = this._state.cachedPayableBalance.subtract(amount);
        if (nextBalance.amount < 0) {
          throw new NegativeSupplierBalanceException(this.id, nextBalance.toDecimal());
        }
        this._state = {
          ...this._state,
          cachedPayableBalance: nextBalance
        };
        this.version++;
        this._domainEvents.push(new SupplierPaymentRecorded(this.id, amount.toDecimal(), referenceId, eventId));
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
  }
});

// ../../packages/procurement/src/domain/SupplierAccountingEntry.ts
var SupplierReferenceType, SupplierAccountingEntry;
var init_SupplierAccountingEntry = __esm({
  "../../packages/procurement/src/domain/SupplierAccountingEntry.ts"() {
    "use strict";
    SupplierReferenceType = /* @__PURE__ */ ((SupplierReferenceType2) => {
      SupplierReferenceType2["GRN"] = "GRN";
      SupplierReferenceType2["PURCHASE_INVOICE"] = "PURCHASE_INVOICE";
      SupplierReferenceType2["PAYMENT"] = "PAYMENT";
      SupplierReferenceType2["DEBIT_NOTE"] = "DEBIT_NOTE";
      SupplierReferenceType2["CREDIT_NOTE"] = "CREDIT_NOTE";
      return SupplierReferenceType2;
    })(SupplierReferenceType || {});
    SupplierAccountingEntry = class {
      constructor(id, _state) {
        this.id = id;
        this._state = _state;
      }
      tenantId() {
        return this._state.tenantId;
      }
      supplierId() {
        return this._state.supplierId;
      }
      type() {
        return this._state.type;
      }
      amount() {
        return this._state.amount;
      }
      referenceType() {
        return this._state.referenceType;
      }
      referenceId() {
        return this._state.referenceId;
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
  }
});

// ../../packages/platform/src/bus/CancellationToken.ts
var CancellationToken;
var init_CancellationToken = __esm({
  "../../packages/platform/src/bus/CancellationToken.ts"() {
    "use strict";
    CancellationToken = class {
      constructor() {
        this._isCancelled = false;
        this.listeners = [];
      }
      /**
       * Internal method called by CancellationTokenSource to trigger cancellation.
       */
      internalCancel() {
        if (this._isCancelled) return;
        this._isCancelled = true;
        this.listeners.forEach((fn) => {
          try {
            fn();
          } catch (err) {
            console.error("Error in cancellation listener:", err);
          }
        });
      }
      get isCancellationRequested() {
        return this._isCancelled;
      }
      register(fn) {
        if (this._isCancelled) {
          fn();
        } else {
          this.listeners.push(fn);
        }
      }
      throwIfCancellationRequested() {
        if (this._isCancelled) {
          throw new Error("Operation cancelled.");
        }
      }
    };
  }
});

// ../../packages/platform/src/bus/PipelineContext.ts
var init_PipelineContext = __esm({
  "../../packages/platform/src/bus/PipelineContext.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/bus/AggregateException.ts
var AggregateException;
var init_AggregateException = __esm({
  "../../packages/platform/src/bus/AggregateException.ts"() {
    "use strict";
    AggregateException = class extends Error {
      constructor(errors, failedHandlers, event, timestamp2 = /* @__PURE__ */ new Date()) {
        super(
          `AggregateException: ${errors.length} handlers failed. Errors: ${errors.map((e) => e.message).join(" | ")}`
        );
        this.errors = errors;
        this.failedHandlers = failedHandlers;
        this.event = event;
        this.timestamp = timestamp2;
        this.name = "AggregateException";
        Object.setPrototypeOf(this, new.target.prototype);
        Object.freeze(this);
      }
    };
  }
});

// ../../packages/platform/src/bus/HandlerInterfaces.ts
var init_HandlerInterfaces = __esm({
  "../../packages/platform/src/bus/HandlerInterfaces.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/bus/CommandBus.ts
var CommandBus;
var init_CommandBus = __esm({
  "../../packages/platform/src/bus/CommandBus.ts"() {
    "use strict";
    init_CancellationToken();
    CommandBus = class {
      constructor() {
        this.handlers = /* @__PURE__ */ new Map();
        this.middlewares = [];
      }
      register(commandKey, handler) {
        if (!commandKey) {
          throw new Error("Command key cannot be null or undefined");
        }
        if (!handler) {
          throw new Error("Command handler instance cannot be null or undefined");
        }
        if (this.handlers.has(commandKey)) {
          throw new Error(
            `Command handler for ${typeof commandKey === "function" ? commandKey.name : commandKey} is already registered.`
          );
        }
        this.handlers.set(commandKey, handler);
      }
      use(middleware) {
        if (!middleware) {
          throw new Error("Middleware cannot be null or undefined");
        }
        this.middlewares.push(middleware);
      }
      async execute(command, contextOverride) {
        if (!command) {
          throw new Error("Command message cannot be null or undefined");
        }
        const commandCls = Object.getPrototypeOf(command).constructor;
        let handler = this.handlers.get(commandCls);
        if (!handler && typeof command.type === "string") {
          handler = this.handlers.get(command.type);
        }
        if (!handler) {
          throw new Error(
            `No handler registered for command: ${command.type || commandCls.name || "AnonymousCommand"}`
          );
        }
        const context = {
          message: command,
          requestId: contextOverride?.requestId || "req-" + Math.random().toString(36).substring(2, 11),
          correlationId: contextOverride?.correlationId || command.id || "corr-" + Math.random().toString(36).substring(2, 11),
          causationId: contextOverride?.causationId,
          tenantId: contextOverride?.tenantId,
          userId: contextOverride?.userId,
          timestamp: command.timestamp || /* @__PURE__ */ new Date(),
          cancellationToken: contextOverride?.cancellationToken || new CancellationToken(),
          metadata: contextOverride?.metadata || {}
        };
        let index = 0;
        const next = async () => {
          if (index < this.middlewares.length) {
            const mw = this.middlewares[index++];
            return mw(context, next);
          }
          if (typeof handler.handle === "function") {
            return handler.handle(command, context);
          } else if (typeof handler.execute === "function") {
            return handler.execute(command);
          } else {
            throw new Error(
              `Handler for ${typeof commandCls === "function" ? commandCls.name : "command"} does not implement handle or execute.`
            );
          }
        };
        return next();
      }
    };
  }
});

// ../../packages/platform/src/bus/QueryBus.ts
var QueryBus;
var init_QueryBus = __esm({
  "../../packages/platform/src/bus/QueryBus.ts"() {
    "use strict";
    init_CancellationToken();
    QueryBus = class {
      constructor() {
        this.handlers = /* @__PURE__ */ new Map();
        this.middlewares = [];
      }
      register(queryKey, handler) {
        if (!queryKey) {
          throw new Error("Query key cannot be null or undefined");
        }
        if (!handler) {
          throw new Error("Query handler instance cannot be null or undefined");
        }
        if (this.handlers.has(queryKey)) {
          throw new Error(
            `Query handler for ${typeof queryKey === "function" ? queryKey.name : queryKey} is already registered.`
          );
        }
        this.handlers.set(queryKey, handler);
      }
      use(middleware) {
        if (!middleware) {
          throw new Error("Middleware cannot be null or undefined");
        }
        this.middlewares.push(middleware);
      }
      async ask(query, contextOverride) {
        if (!query) {
          throw new Error("Query message cannot be null or undefined");
        }
        const queryCls = Object.getPrototypeOf(query).constructor;
        let handler = this.handlers.get(queryCls);
        if (!handler && typeof query.type === "string") {
          handler = this.handlers.get(query.type);
        }
        if (!handler) {
          throw new Error(
            `No handler registered for query: ${query.type || queryCls.name || "AnonymousQuery"}`
          );
        }
        const context = {
          message: query,
          requestId: contextOverride?.requestId || "req-" + Math.random().toString(36).substring(2, 11),
          correlationId: contextOverride?.correlationId || query.id || "corr-" + Math.random().toString(36).substring(2, 11),
          causationId: contextOverride?.causationId,
          tenantId: contextOverride?.tenantId,
          userId: contextOverride?.userId,
          timestamp: query.timestamp || /* @__PURE__ */ new Date(),
          cancellationToken: contextOverride?.cancellationToken || new CancellationToken(),
          metadata: contextOverride?.metadata || {}
        };
        let index = 0;
        const next = async () => {
          if (index < this.middlewares.length) {
            const mw = this.middlewares[index++];
            return mw(context, next);
          }
          if (typeof handler.handle === "function") {
            return handler.handle(query, context);
          } else if (typeof handler.execute === "function") {
            return handler.execute(query);
          } else {
            throw new Error(
              `Handler for ${typeof queryCls === "function" ? queryCls.name : "query"} does not implement handle or execute.`
            );
          }
        };
        return next();
      }
    };
  }
});

// ../../packages/platform/src/bus/EventBus.ts
var EventBus;
var init_EventBus = __esm({
  "../../packages/platform/src/bus/EventBus.ts"() {
    "use strict";
    init_CancellationToken();
    init_AggregateException();
    EventBus = class {
      constructor() {
        this.handlers = /* @__PURE__ */ new Map();
      }
      subscribe(eventKey, handler) {
        if (!eventKey) {
          throw new Error("Event key cannot be null or undefined");
        }
        if (!handler) {
          throw new Error("Event handler instance cannot be null or undefined");
        }
        const list = this.handlers.get(eventKey) || [];
        list.push(handler);
        this.handlers.set(eventKey, list);
      }
      async publish(event, contextOverride) {
        if (!event) {
          throw new Error("Event message cannot be null or undefined");
        }
        const eventCls = Object.getPrototypeOf(event).constructor;
        const classHandlers = this.handlers.get(eventCls) || [];
        const stringHandlers = typeof event.type === "string" ? this.handlers.get(event.type) || [] : [];
        const handlersList = [...classHandlers, ...stringHandlers];
        if (handlersList.length === 0) {
          return;
        }
        const context = {
          message: event,
          requestId: contextOverride?.requestId || "req-" + Math.random().toString(36).substring(2, 11),
          correlationId: contextOverride?.correlationId || event.id || "corr-" + Math.random().toString(36).substring(2, 11),
          causationId: contextOverride?.causationId || event.id || "cause-" + Math.random().toString(36).substring(2, 11),
          tenantId: contextOverride?.tenantId,
          userId: contextOverride?.userId,
          timestamp: event.timestamp || /* @__PURE__ */ new Date(),
          cancellationToken: contextOverride?.cancellationToken || new CancellationToken(),
          metadata: contextOverride?.metadata || {}
        };
        const results = await Promise.allSettled(
          handlersList.map(async (handler) => {
            if (typeof handler === "function") {
              await handler(event);
            } else if (typeof handler.handle === "function") {
              await handler.handle(event, context);
            } else if (typeof handler.execute === "function") {
              await handler.execute(event);
            } else {
              throw new Error("Handler does not implement handle, execute, or behave as a function.");
            }
          })
        );
        const errors = [];
        const failedHandlers = [];
        results.forEach((res, idx) => {
          if (res.status === "rejected") {
            const handler = handlersList[idx];
            const handlerName = Object.getPrototypeOf(handler).constructor.name || `Handler_${idx}`;
            failedHandlers.push(handlerName);
            errors.push(res.reason instanceof Error ? res.reason : new Error(String(res.reason)));
          }
        });
        if (errors.length > 0) {
          throw new AggregateException(errors, failedHandlers, event, event.timestamp);
        }
      }
    };
  }
});

// ../../packages/platform/src/persistence/ITransaction.ts
var init_ITransaction = __esm({
  "../../packages/platform/src/persistence/ITransaction.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/UnitOfWork.ts
var init_UnitOfWork = __esm({
  "../../packages/platform/src/persistence/UnitOfWork.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/EventStore.ts
var init_EventStore = __esm({
  "../../packages/platform/src/persistence/EventStore.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/Outbox.ts
var init_Outbox = __esm({
  "../../packages/platform/src/persistence/Outbox.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/ISnapshotStore.ts
var init_ISnapshotStore = __esm({
  "../../packages/platform/src/persistence/ISnapshotStore.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/DeviceSequencer.ts
var init_DeviceSequencer = __esm({
  "../../packages/platform/src/persistence/DeviceSequencer.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/doubles/InMemoryTransaction.ts
var init_InMemoryTransaction = __esm({
  "../../packages/platform/src/persistence/doubles/InMemoryTransaction.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/doubles/InMemoryEventStore.ts
var init_InMemoryEventStore = __esm({
  "../../packages/platform/src/persistence/doubles/InMemoryEventStore.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/doubles/InMemoryOutbox.ts
var init_InMemoryOutbox = __esm({
  "../../packages/platform/src/persistence/doubles/InMemoryOutbox.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/doubles/InMemoryUnitOfWork.ts
var init_InMemoryUnitOfWork = __esm({
  "../../packages/platform/src/persistence/doubles/InMemoryUnitOfWork.ts"() {
    "use strict";
    init_InMemoryTransaction();
  }
});

// ../../packages/platform/src/persistence/doubles/FaultInjectingUnitOfWork.ts
var init_FaultInjectingUnitOfWork = __esm({
  "../../packages/platform/src/persistence/doubles/FaultInjectingUnitOfWork.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/doubles/InMemorySnapshotStore.ts
var init_InMemorySnapshotStore = __esm({
  "../../packages/platform/src/persistence/doubles/InMemorySnapshotStore.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/repository/Mapper.ts
var init_Mapper = __esm({
  "../../packages/platform/src/persistence/repository/Mapper.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/repository/RepositoryMetadata.ts
var init_RepositoryMetadata = __esm({
  "../../packages/platform/src/persistence/repository/RepositoryMetadata.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/repository/ConcurrencyException.ts
var init_ConcurrencyException = __esm({
  "../../packages/platform/src/persistence/repository/ConcurrencyException.ts"() {
    "use strict";
    init_src();
  }
});

// ../../packages/platform/src/persistence/repository/Specification.ts
var Specification, AndSpecification, OrSpecification, NotSpecification;
var init_Specification = __esm({
  "../../packages/platform/src/persistence/repository/Specification.ts"() {
    "use strict";
    Specification = class {
      and(other) {
        return new AndSpecification(this, other);
      }
      or(other) {
        return new OrSpecification(this, other);
      }
      not() {
        return new NotSpecification(this);
      }
    };
    AndSpecification = class extends Specification {
      constructor(left, right) {
        super();
        this.left = left;
        this.right = right;
      }
      toExpression() {
        return { operator: "AND", left: this.left.toExpression(), right: this.right.toExpression() };
      }
    };
    OrSpecification = class extends Specification {
      constructor(left, right) {
        super();
        this.left = left;
        this.right = right;
      }
      toExpression() {
        return { operator: "OR", left: this.left.toExpression(), right: this.right.toExpression() };
      }
    };
    NotSpecification = class extends Specification {
      constructor(spec) {
        super();
        this.spec = spec;
      }
      toExpression() {
        return { operator: "NOT", left: this.spec.toExpression() };
      }
    };
  }
});

// ../../packages/platform/src/persistence/repository/IRepository.ts
var init_IRepository = __esm({
  "../../packages/platform/src/persistence/repository/IRepository.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/repository/IProjectionRepository.ts
var init_IProjectionRepository = __esm({
  "../../packages/platform/src/persistence/repository/IProjectionRepository.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/repository/RepositoryRegistry.ts
var init_RepositoryRegistry = __esm({
  "../../packages/platform/src/persistence/repository/RepositoryRegistry.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/repository/RepositoryDecorators.ts
var init_RepositoryDecorators = __esm({
  "../../packages/platform/src/persistence/repository/RepositoryDecorators.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/persistence/index.ts
var init_persistence = __esm({
  "../../packages/platform/src/persistence/index.ts"() {
    "use strict";
    init_ITransaction();
    init_UnitOfWork();
    init_EventStore();
    init_Outbox();
    init_ISnapshotStore();
    init_DeviceSequencer();
    init_InMemoryTransaction();
    init_InMemoryEventStore();
    init_InMemoryOutbox();
    init_InMemoryUnitOfWork();
    init_FaultInjectingUnitOfWork();
    init_InMemorySnapshotStore();
    init_Mapper();
    init_RepositoryMetadata();
    init_ConcurrencyException();
    init_Specification();
    init_IRepository();
    init_IProjectionRepository();
    init_RepositoryRegistry();
    init_RepositoryDecorators();
  }
});

// ../../packages/platform/src/notifications/NotificationCenter.ts
var NotificationCenter, notificationCenter;
var init_NotificationCenter = __esm({
  "../../packages/platform/src/notifications/NotificationCenter.ts"() {
    "use strict";
    NotificationCenter = class {
      constructor() {
        this.notifications = [];
        this.listeners = /* @__PURE__ */ new Set();
      }
      notify(notification) {
        const newNotif = {
          ...notification,
          id: Math.random().toString(36).substr(2, 9),
          isRead: false,
          createdAt: Date.now()
        };
        this.notifications.unshift(newNotif);
        this.broadcast();
      }
      markAsRead(id) {
        const notif = this.notifications.find((n) => n.id === id);
        if (notif) {
          notif.isRead = true;
          this.broadcast();
        }
      }
      subscribe(listener) {
        this.listeners.add(listener);
        listener(this.notifications);
        return () => this.listeners.delete(listener);
      }
      broadcast() {
        this.listeners.forEach((listener) => listener([...this.notifications]));
      }
    };
    notificationCenter = new NotificationCenter();
  }
});

// ../../packages/platform/src/search/SearchEngine.ts
var SearchEngine, searchEngine;
var init_SearchEngine = __esm({
  "../../packages/platform/src/search/SearchEngine.ts"() {
    "use strict";
    SearchEngine = class {
      constructor() {
        this.providers = [];
      }
      registerProvider(provider) {
        this.providers.push(provider);
      }
      async search(query) {
        if (!query || query.trim() === "") return [];
        const results = await Promise.all(
          this.providers.map((p) => p.search(query).catch((e) => {
            console.error(`SearchProvider ${p.name} failed:`, e);
            return [];
          }))
        );
        return results.flat();
      }
    };
    searchEngine = new SearchEngine();
  }
});

// ../../packages/platform/src/domain/ValueObjects.ts
var Quantity;
var init_ValueObjects = __esm({
  "../../packages/platform/src/domain/ValueObjects.ts"() {
    "use strict";
    Quantity = class _Quantity {
      constructor(amount, unit = "pcs", precision = 0) {
        this.amount = amount;
        this.unit = unit;
        this.precision = precision;
      }
      static fromDecimal(value, unit = "pcs", precision = 0) {
        const factor = Math.pow(10, precision);
        return new _Quantity(Math.round(value * factor), unit, precision);
      }
      toDecimal() {
        const factor = Math.pow(10, this.precision);
        return this.amount / factor;
      }
      add(other) {
        if (this.unit !== other.unit) throw new Error("Unit mismatch");
        return new _Quantity(this.amount + other.amount, this.unit, this.precision);
      }
      subtract(other) {
        if (this.unit !== other.unit) throw new Error("Unit mismatch");
        return new _Quantity(this.amount - other.amount, this.unit, this.precision);
      }
    };
  }
});

// ../../packages/platform/src/read-models/Projection.ts
var init_Projection = __esm({
  "../../packages/platform/src/read-models/Projection.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/time/IClock.ts
var init_IClock = __esm({
  "../../packages/platform/src/services/time/IClock.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/time/SystemClock.ts
var init_SystemClock = __esm({
  "../../packages/platform/src/services/time/SystemClock.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/time/MockClock.ts
var init_MockClock = __esm({
  "../../packages/platform/src/services/time/MockClock.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/security/IPasswordHasher.ts
var init_IPasswordHasher = __esm({
  "../../packages/platform/src/services/security/IPasswordHasher.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/security/Pbkdf2PasswordHasher.ts
var init_Pbkdf2PasswordHasher = __esm({
  "../../packages/platform/src/services/security/Pbkdf2PasswordHasher.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/security/IEncryptionService.ts
var init_IEncryptionService = __esm({
  "../../packages/platform/src/services/security/IEncryptionService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/security/SystemEncryptionService.ts
var init_SystemEncryptionService = __esm({
  "../../packages/platform/src/services/security/SystemEncryptionService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/storage/IStorageService.ts
var init_IStorageService = __esm({
  "../../packages/platform/src/services/storage/IStorageService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/id/IIdGenerator.ts
var init_IIdGenerator = __esm({
  "../../packages/platform/src/services/id/IIdGenerator.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/id/UuidGenerator.ts
var init_UuidGenerator = __esm({
  "../../packages/platform/src/services/id/UuidGenerator.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/id/MockIdGenerator.ts
var init_MockIdGenerator = __esm({
  "../../packages/platform/src/services/id/MockIdGenerator.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/id/ISequenceGenerator.ts
var init_ISequenceGenerator = __esm({
  "../../packages/platform/src/services/id/ISequenceGenerator.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/id/InMemorySequenceGenerator.ts
var init_InMemorySequenceGenerator = __esm({
  "../../packages/platform/src/services/id/InMemorySequenceGenerator.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/currency/ICurrencyService.ts
var init_ICurrencyService = __esm({
  "../../packages/platform/src/services/currency/ICurrencyService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/currency/SystemCurrencyService.ts
var init_SystemCurrencyService = __esm({
  "../../packages/platform/src/services/currency/SystemCurrencyService.ts"() {
    "use strict";
    init_src();
  }
});

// ../../packages/platform/src/services/currency/INumberFormatter.ts
var init_INumberFormatter = __esm({
  "../../packages/platform/src/services/currency/INumberFormatter.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/currency/SystemNumberFormatter.ts
var init_SystemNumberFormatter = __esm({
  "../../packages/platform/src/services/currency/SystemNumberFormatter.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/validation/IValidationService.ts
var init_IValidationService = __esm({
  "../../packages/platform/src/services/validation/IValidationService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/validation/ZodValidationService.ts
var init_ZodValidationService = __esm({
  "../../packages/platform/src/services/validation/ZodValidationService.ts"() {
    "use strict";
    init_src();
  }
});

// ../../packages/platform/src/services/authorization/IAuthorizationService.ts
var init_IAuthorizationService = __esm({
  "../../packages/platform/src/services/authorization/IAuthorizationService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/authorization/InMemoryAuthorizationService.ts
var init_InMemoryAuthorizationService = __esm({
  "../../packages/platform/src/services/authorization/InMemoryAuthorizationService.ts"() {
    "use strict";
    init_src();
  }
});

// ../../packages/platform/src/services/settings/ISettingsService.ts
var init_ISettingsService = __esm({
  "../../packages/platform/src/services/settings/ISettingsService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/settings/InMemorySettingsService.ts
var init_InMemorySettingsService = __esm({
  "../../packages/platform/src/services/settings/InMemorySettingsService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/feature-flags/IFeatureFlagService.ts
var init_IFeatureFlagService = __esm({
  "../../packages/platform/src/services/feature-flags/IFeatureFlagService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/feature-flags/InMemoryFeatureFlagService.ts
var init_InMemoryFeatureFlagService = __esm({
  "../../packages/platform/src/services/feature-flags/InMemoryFeatureFlagService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/logging/ILogger.ts
var init_ILogger = __esm({
  "../../packages/platform/src/services/logging/ILogger.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/logging/IAuditLogger.ts
var init_IAuditLogger = __esm({
  "../../packages/platform/src/services/logging/IAuditLogger.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/logging/ConsoleAuditLogger.ts
var init_ConsoleAuditLogger = __esm({
  "../../packages/platform/src/services/logging/ConsoleAuditLogger.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/search/ISearchService.ts
var init_ISearchService = __esm({
  "../../packages/platform/src/services/search/ISearchService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/cache/ICacheService.ts
var init_ICacheService = __esm({
  "../../packages/platform/src/services/cache/ICacheService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/notifications/INotificationService.ts
var init_INotificationService = __esm({
  "../../packages/platform/src/services/notifications/INotificationService.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/context/ITenantContext.ts
var init_ITenantContext = __esm({
  "../../packages/platform/src/services/context/ITenantContext.ts"() {
    "use strict";
  }
});

// ../../packages/platform/src/services/index.ts
var init_services = __esm({
  "../../packages/platform/src/services/index.ts"() {
    "use strict";
    init_IClock();
    init_SystemClock();
    init_MockClock();
    init_IPasswordHasher();
    init_Pbkdf2PasswordHasher();
    init_IEncryptionService();
    init_SystemEncryptionService();
    init_IStorageService();
    init_IIdGenerator();
    init_UuidGenerator();
    init_MockIdGenerator();
    init_ISequenceGenerator();
    init_InMemorySequenceGenerator();
    init_ICurrencyService();
    init_SystemCurrencyService();
    init_INumberFormatter();
    init_SystemNumberFormatter();
    init_IValidationService();
    init_ZodValidationService();
    init_IAuthorizationService();
    init_InMemoryAuthorizationService();
    init_ISettingsService();
    init_InMemorySettingsService();
    init_IFeatureFlagService();
    init_InMemoryFeatureFlagService();
    init_ILogger();
    init_IAuditLogger();
    init_ConsoleAuditLogger();
    init_ISearchService();
    init_ICacheService();
    init_INotificationService();
    init_ITenantContext();
  }
});

// ../../packages/platform/src/index.ts
var commandBus, queryBus, eventBus;
var init_src2 = __esm({
  "../../packages/platform/src/index.ts"() {
    "use strict";
    init_CancellationToken();
    init_PipelineContext();
    init_AggregateException();
    init_HandlerInterfaces();
    init_CommandBus();
    init_QueryBus();
    init_EventBus();
    init_persistence();
    init_NotificationCenter();
    init_SearchEngine();
    init_ValueObjects();
    init_Projection();
    init_services();
    init_CommandBus();
    init_QueryBus();
    init_EventBus();
    init_src();
    commandBus = new CommandBus();
    queryBus = new QueryBus();
    eventBus = new EventBus();
  }
});

// ../../packages/procurement/src/domain/PurchaseOrder.ts
var PurchaseOrderLine, PurchaseOrder;
var init_PurchaseOrder = __esm({
  "../../packages/procurement/src/domain/PurchaseOrder.ts"() {
    "use strict";
    init_src2();
    init_ProcurementEvents();
    init_Exceptions();
    PurchaseOrderLine = class _PurchaseOrderLine {
      constructor(id, _state) {
        this.id = id;
        this._state = _state;
      }
      productId() {
        return this._state.productId;
      }
      orderedQuantity() {
        return this._state.orderedQuantity;
      }
      receivedQuantity() {
        return this._state.receivedQuantity;
      }
      cancelledQuantity() {
        return this._state.cancelledQuantity;
      }
      unitCost() {
        return this._state.unitCost;
      }
      lineTotal() {
        return this._state.lineTotal;
      }
      remainingQuantity() {
        return this._state.orderedQuantity.subtract(this._state.receivedQuantity).subtract(this._state.cancelledQuantity);
      }
      incrementReceipt(qty) {
        const nextRecv = this._state.receivedQuantity.add(qty);
        if (nextRecv.amount > this._state.orderedQuantity.amount) {
          throw new OverReceiveQuantityException(this._state.productId, nextRecv.amount, this._state.orderedQuantity.amount);
        }
        return new _PurchaseOrderLine(this.id, {
          ...this._state,
          receivedQuantity: nextRecv
        });
      }
      cancelRemaining() {
        const remaining = this.remainingQuantity();
        return new _PurchaseOrderLine(this.id, {
          ...this._state,
          cancelledQuantity: this._state.cancelledQuantity.add(remaining)
        });
      }
      toSnapshot() {
        return { ...this._state };
      }
    };
    PurchaseOrder = class _PurchaseOrder {
      constructor(id, version2, isDeleted, createdAt, updatedAt, _state) {
        this.id = id;
        this.version = version2;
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
      supplierId() {
        return this._state.supplierId;
      }
      documentNumber() {
        return this._state.documentNumber;
      }
      status() {
        return this._state.status;
      }
      lines() {
        return this._state.lines;
      }
      static create(id, tenantId, businessId, supplierId, documentNumber, createdBy, eventId, now) {
        const po = new _PurchaseOrder(id, 1, false, now, now, {
          tenantId,
          businessId,
          supplierId,
          documentNumber,
          status: "DRAFT",
          expectedDeliveryDate: null,
          notes: null,
          createdBy,
          lines: []
        });
        po._domainEvents.push(new PurchaseOrderCreated(id, tenantId, supplierId, documentNumber, eventId));
        return po;
      }
      addLine(lineId, productId, orderedQty, unitCost, eventId) {
        if (this._state.status !== "DRAFT") {
          throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, "Cannot add lines to approved PO.");
        }
        const existingIndex = this._state.lines.findIndex((l) => l.productId() === productId);
        let updatedLines;
        if (existingIndex !== -1) {
          updatedLines = this._state.lines.map((line2, idx) => {
            if (idx === existingIndex) {
              const nextQty = line2.orderedQuantity().add(orderedQty);
              const lineTotal = line2.unitCost().multiply(nextQty.amount);
              return new PurchaseOrderLine(line2.id, {
                ...line2.toSnapshot(),
                orderedQuantity: nextQty,
                lineTotal
              });
            }
            return line2;
          });
        } else {
          const lineTotal = unitCost.multiply(orderedQty.amount);
          const line2 = new PurchaseOrderLine(lineId, {
            id: lineId,
            productId,
            orderedQuantity: orderedQty,
            unitCost,
            lineTotal,
            receivedQuantity: new Quantity(0, orderedQty.unit, orderedQty.precision),
            cancelledQuantity: new Quantity(0, orderedQty.unit, orderedQty.precision)
          });
          updatedLines = [...this._state.lines, line2];
        }
        this._state = {
          ...this._state,
          lines: updatedLines
        };
        this.version++;
        this._domainEvents.push(new PurchaseOrderLineAdded(this.id, lineId, productId, orderedQty.toDecimal(), unitCost.toDecimal(), eventId));
      }
      approve(eventId) {
        if (this._state.status !== "DRAFT") {
          throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, "Only draft orders can be approved.");
        }
        if (this._state.lines.length === 0) {
          throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, "Cannot approve PO with no lines.");
        }
        this._state = { ...this._state, status: "APPROVED" };
        this.version++;
        this._domainEvents.push(new PurchaseOrderApproved(this.id, eventId));
      }
      recordReceipt(items, eventId) {
        if (this._state.status !== "APPROVED" && this._state.status !== "PARTIAL_RECEIPT") {
          throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, `Cannot receive goods in state: ${this._state.status}`);
        }
        const updatedLines = this._state.lines.map((line2) => {
          const match = items.find((i) => i.productId === line2.productId());
          if (match) {
            return line2.incrementReceipt(match.quantity);
          }
          return line2;
        });
        const isFullyReceived = updatedLines.every((l) => l.remainingQuantity().amount === 0);
        this._state = {
          ...this._state,
          lines: updatedLines,
          status: isFullyReceived ? "COMPLETED" : "PARTIAL_RECEIPT"
        };
        this.version++;
        this._domainEvents.push(new PurchaseOrderReceiptRecorded(
          this.id,
          items.map((i) => ({ productId: i.productId, quantityDecimal: i.quantity.toDecimal() })),
          eventId
        ));
      }
      cancel(eventId) {
        if (this._state.status === "COMPLETED" || this._state.status === "CANCELLED") {
          throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, "Cannot cancel a finalized PO.");
        }
        const updatedLines = this._state.lines.map((line2) => line2.cancelRemaining());
        this._state = {
          ...this._state,
          lines: updatedLines,
          status: "CANCELLED"
        };
        this.version++;
        this._domainEvents.push(new PurchaseOrderCancelled(this.id, eventId));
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
          lines: this._state.lines.map((l) => l.toSnapshot())
        };
      }
      conflictPolicy() {
        return "Merge";
      }
    };
  }
});

// ../../packages/procurement/src/domain/GoodsReceiptNote.ts
var GoodsReceiptNoteLine, GoodsReceiptNote;
var init_GoodsReceiptNote = __esm({
  "../../packages/procurement/src/domain/GoodsReceiptNote.ts"() {
    "use strict";
    init_src2();
    init_src();
    init_ProcurementEvents();
    init_Exceptions();
    GoodsReceiptNoteLine = class _GoodsReceiptNoteLine {
      constructor(id, _state) {
        this.id = id;
        this._state = _state;
      }
      productId() {
        return this._state.productId;
      }
      receivedQuantity() {
        return this._state.receivedQuantity;
      }
      acceptedQuantity() {
        return this._state.acceptedQuantity;
      }
      rejectedQuantity() {
        return this._state.rejectedQuantity;
      }
      damagedQuantity() {
        return this._state.damagedQuantity;
      }
      quarantineQuantity() {
        return this._state.quarantineQuantity;
      }
      unitCost() {
        return this._state.unitCost;
      }
      lineTotal() {
        return this._state.lineTotal;
      }
      purchaseOrderLineId() {
        return this._state.purchaseOrderLineId;
      }
      updateInspection(accepted, rejected, damaged, quarantine) {
        const totalInspected = accepted.amount + rejected.amount + damaged.amount + quarantine.amount;
        if (totalInspected > this._state.receivedQuantity.amount) {
          throw new Error(`Total inspected ${totalInspected} exceeds received quantity ${this._state.receivedQuantity.amount}.`);
        }
        return new _GoodsReceiptNoteLine(this.id, {
          ...this._state,
          acceptedQuantity: accepted,
          rejectedQuantity: rejected,
          damagedQuantity: damaged,
          quarantineQuantity: quarantine
        });
      }
      toSnapshot() {
        return { ...this._state };
      }
    };
    GoodsReceiptNote = class _GoodsReceiptNote {
      constructor(id, version2, isDeleted, createdAt, updatedAt, _state) {
        this.id = id;
        this.version = version2;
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
      supplierId() {
        return this._state.supplierId;
      }
      documentNumber() {
        return this._state.documentNumber;
      }
      status() {
        return this._state.status;
      }
      lines() {
        return this._state.lines;
      }
      qualityInspectionStatus() {
        return this._state.qualityInspectionStatus;
      }
      purchaseOrderId() {
        return this._state.purchaseOrderId;
      }
      notes() {
        return this._state.notes;
      }
      createdBy() {
        return this._state.createdBy;
      }
      totalValue() {
        let total = Money.fromMinorUnits(0, "INR");
        for (const line2 of this._state.lines) {
          total = total.add(line2.lineTotal());
        }
        return total;
      }
      static create(id, tenantId, businessId, supplierId, documentNumber, purchaseOrderId, createdBy, eventId, now) {
        const grn = new _GoodsReceiptNote(id, 1, false, now, now, {
          tenantId,
          businessId,
          supplierId,
          documentNumber,
          status: "DRAFT",
          qualityInspectionStatus: "PENDING",
          purchaseOrderId,
          notes: null,
          createdBy,
          lines: []
        });
        grn._domainEvents.push(new GoodsReceiptNoteCreated(id, tenantId, supplierId, documentNumber, eventId));
        return grn;
      }
      addLine(lineId, productId, receivedQty, unitCost, poLineId, eventId) {
        if (this._state.status !== "DRAFT") {
          throw new GoodsReceiptAlreadyCompletedException(this.id);
        }
        const exists2 = this._state.lines.some((l) => l.productId() === productId);
        if (exists2) {
          throw new DuplicateProductLineException(productId);
        }
        const lineTotal = unitCost.multiply(receivedQty.amount);
        const line2 = new GoodsReceiptNoteLine(lineId, {
          id: lineId,
          productId,
          receivedQuantity: receivedQty,
          acceptedQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
          rejectedQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
          damagedQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
          quarantineQuantity: new Quantity(0, receivedQty.unit, receivedQty.precision),
          unitCost,
          lineTotal,
          purchaseOrderLineId: poLineId
        });
        this._state.lines.push(line2);
        this.version++;
        this._domainEvents.push(new GoodsReceiptNoteLineAdded(this.id, lineId, productId, receivedQty.toDecimal(), unitCost.toDecimal(), eventId));
      }
      receive(eventId) {
        if (this._state.status !== "DRAFT") {
          throw new GoodsReceiptAlreadyCompletedException(this.id);
        }
        this._state = { ...this._state, status: "RECEIVED" };
        this.version++;
        this._domainEvents.push(new GoodsReceiptNoteReceived(this.id, eventId));
      }
      inspect(itemInspections, eventId) {
        if (this._state.status !== "RECEIVED") {
          throw new InvalidPurchaseOrderStateException(this.documentNumber(), this._state.status, "Can only inspect goods that have been received.");
        }
        const updatedLines = this._state.lines.map((line2) => {
          const match = itemInspections.find((i) => i.productId === line2.productId());
          if (match) {
            return line2.updateInspection(match.accepted, match.rejected, match.damaged, match.quarantine);
          }
          return line2;
        });
        let anyFailed = false;
        let fullyInspected = true;
        for (const line2 of updatedLines) {
          const inspectedAmount = line2.acceptedQuantity().amount + line2.rejectedQuantity().amount + line2.damagedQuantity().amount + line2.quarantineQuantity().amount;
          if (inspectedAmount < line2.receivedQuantity().amount) {
            fullyInspected = false;
          }
          if (line2.rejectedQuantity().amount > 0 || line2.damagedQuantity().amount > 0) {
            anyFailed = true;
          }
        }
        this._state = {
          ...this._state,
          lines: updatedLines,
          status: fullyInspected ? "INSPECTED" : "RECEIVED",
          qualityInspectionStatus: anyFailed ? "PARTIAL" : "PASSED"
        };
        this.version++;
        this._domainEvents.push(new GoodsReceiptNoteInspected(
          this.id,
          itemInspections.map((i) => ({ productId: i.productId, acceptedDecimal: i.accepted.toDecimal() })),
          eventId
        ));
      }
      complete(eventId, now) {
        if (this._state.status !== "INSPECTED" && this._state.status !== "RECEIVED") {
          throw new InvalidPurchaseOrderStateException(this.documentNumber(), this._state.status, "Cannot complete GRN from current status.");
        }
        this._state = {
          ...this._state,
          status: "COMPLETED"
        };
        this.version++;
        const items = this._state.lines.map((l) => ({
          productId: l.productId(),
          quantity: l.acceptedQuantity().amount,
          // Only dispatch accepted stock to inventory!
          unitCost: l.unitCost().toDecimal(),
          locationId: "loc-1"
          // Default storage location
        }));
        this._domainEvents.push(new GoodsReceiptCompleted(
          this.id,
          this.id,
          this.supplierId(),
          this.totalValue().toDecimal(),
          this.purchaseOrderId(),
          this.businessId(),
          this.tenantId(),
          this.documentNumber(),
          items,
          eventId
        ));
      }
      cancel() {
        if (this._state.status === "COMPLETED" || this._state.status === "CANCELLED") {
          throw new GoodsReceiptAlreadyCompletedException(this.id);
        }
        this._state = {
          ...this._state,
          status: "CANCELLED"
        };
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
          lines: this._state.lines.map((l) => l.toSnapshot())
        };
      }
      conflictPolicy() {
        return "Immutable";
      }
    };
  }
});

// ../../packages/procurement/src/domain/ProcurementPolicies.ts
var ProcurementPolicies;
var init_ProcurementPolicies = __esm({
  "../../packages/procurement/src/domain/ProcurementPolicies.ts"() {
    "use strict";
    init_Exceptions();
    ProcurementPolicies = class {
      static validateReceiptAgainstPO(po, receivedItems) {
        if (po.status() === "COMPLETED") {
          throw new InvalidPurchaseOrderStateException(po.documentNumber(), po.status(), `Cannot receive against Purchase Order ${po.documentNumber()} because it is completed.`);
        }
        if (po.status() === "CANCELLED") {
          throw new InvalidPurchaseOrderStateException(po.documentNumber(), po.status(), `Cannot receive against Purchase Order ${po.documentNumber()} because it is cancelled.`);
        }
        if (po.status() === "DRAFT") {
          throw new InvalidPurchaseOrderStateException(po.documentNumber(), po.status(), `Cannot receive against Purchase Order ${po.documentNumber()} because it is still in draft state.`);
        }
        for (const item of receivedItems) {
          if (item.quantity.amount <= 0) {
            throw new Error(`Cannot receive non-positive quantity for product ${item.productId}`);
          }
          const poLine = po.lines().find((l) => l.productId() === item.productId);
          if (!poLine) {
            throw new Error(`Product ${item.productId} is not on Purchase Order ${po.documentNumber()}`);
          }
          const available = poLine.orderedQuantity().amount - poLine.receivedQuantity().amount;
          if (item.quantity.amount > available) {
            throw new OverReceiveQuantityException(item.productId, item.quantity.amount, available + poLine.receivedQuantity().amount);
          }
        }
      }
    };
  }
});

// ../../packages/procurement/src/domain/Specifications.ts
var SupplierIdSpecification, TenantIdSpecification, DocumentNumberSpecification, PurchaseOrderStatusSpecification;
var init_Specifications = __esm({
  "../../packages/procurement/src/domain/Specifications.ts"() {
    "use strict";
    init_src2();
    SupplierIdSpecification = class extends Specification {
      constructor(supplierId) {
        super();
        this.supplierId = supplierId;
      }
      toExpression() {
        return { field: "supplierId", operator: "EQ", value: this.supplierId };
      }
    };
    TenantIdSpecification = class extends Specification {
      constructor(tenantId) {
        super();
        this.tenantId = tenantId;
      }
      toExpression() {
        return { field: "tenantId", operator: "EQ", value: this.tenantId };
      }
    };
    DocumentNumberSpecification = class extends Specification {
      constructor(documentNumber) {
        super();
        this.documentNumber = documentNumber;
      }
      toExpression() {
        return { field: "documentNumber", operator: "EQ", value: this.documentNumber };
      }
    };
    PurchaseOrderStatusSpecification = class extends Specification {
      constructor(status) {
        super();
        this.status = status;
      }
      toExpression() {
        if (Array.isArray(this.status)) {
          return { field: "status", operator: "IN", value: this.status };
        }
        return { field: "status", operator: "EQ", value: this.status };
      }
    };
  }
});

// ../../packages/procurement/src/services/IGoodsInspectionPolicy.ts
var init_IGoodsInspectionPolicy = __esm({
  "../../packages/procurement/src/services/IGoodsInspectionPolicy.ts"() {
    "use strict";
  }
});

// ../../packages/procurement/src/services/StandardGoodsInspectionPolicy.ts
var AlwaysInspectRule, SupplierRatingInspectionRule, StandardGoodsInspectionPolicy;
var init_StandardGoodsInspectionPolicy = __esm({
  "../../packages/procurement/src/services/StandardGoodsInspectionPolicy.ts"() {
    "use strict";
    AlwaysInspectRule = class {
      shouldInspect() {
        return true;
      }
    };
    SupplierRatingInspectionRule = class {
      constructor(supplierRatingProvider, minPassingRating = 80) {
        this.supplierRatingProvider = supplierRatingProvider;
        this.minPassingRating = minPassingRating;
      }
      async shouldInspectAsync(grn) {
        const rating = await this.supplierRatingProvider(grn.supplierId());
        return rating < this.minPassingRating;
      }
      shouldInspect(grn) {
        return false;
      }
    };
    StandardGoodsInspectionPolicy = class {
      constructor(rulesOrRequired) {
        this.rules = [];
        if (typeof rulesOrRequired === "boolean") {
          if (rulesOrRequired) {
            this.rules.push(new AlwaysInspectRule());
          }
        } else {
          this.rules = rulesOrRequired;
        }
      }
      async evaluate(grn) {
        let requiresInspection = false;
        for (const rule of this.rules) {
          if (rule.shouldInspect(grn)) {
            requiresInspection = true;
            break;
          }
          if (rule.shouldInspectAsync) {
            const res = await rule.shouldInspectAsync(grn);
            if (res) {
              requiresInspection = true;
              break;
            }
          }
        }
        if (requiresInspection) {
          return {
            status: "RECEIVED",
            qualityStatus: "PENDING",
            autoInspect: false
          };
        }
        return {
          status: "COMPLETED",
          qualityStatus: "PASSED",
          autoInspect: true
        };
      }
    };
  }
});

// ../../packages/procurement/src/repositories/ISupplierRepository.ts
var init_ISupplierRepository = __esm({
  "../../packages/procurement/src/repositories/ISupplierRepository.ts"() {
    "use strict";
  }
});

// ../../packages/procurement/src/repositories/ISupplierAccountingRepository.ts
var init_ISupplierAccountingRepository = __esm({
  "../../packages/procurement/src/repositories/ISupplierAccountingRepository.ts"() {
    "use strict";
  }
});

// ../../packages/procurement/src/repositories/IPurchaseOrderRepository.ts
var init_IPurchaseOrderRepository = __esm({
  "../../packages/procurement/src/repositories/IPurchaseOrderRepository.ts"() {
    "use strict";
  }
});

// ../../packages/procurement/src/repositories/IGoodsReceiptNoteRepository.ts
var init_IGoodsReceiptNoteRepository = __esm({
  "../../packages/procurement/src/repositories/IGoodsReceiptNoteRepository.ts"() {
    "use strict";
  }
});

// ../../packages/integration/src/events/IntegrationEvent.ts
var IntegrationEvent;
var init_IntegrationEvent = __esm({
  "../../packages/integration/src/events/IntegrationEvent.ts"() {
    "use strict";
    init_src();
    IntegrationEvent = class extends DomainEvent {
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
    };
  }
});

// ../../packages/integration/src/events/PublicEvents.ts
var GoodsReceiptCompletedIntegrationEvent;
var init_PublicEvents = __esm({
  "../../packages/integration/src/events/PublicEvents.ts"() {
    "use strict";
    init_IntegrationEvent();
    GoodsReceiptCompletedIntegrationEvent = class extends IntegrationEvent {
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
    };
  }
});

// ../../packages/integration/src/mapping/IIntegrationEventMapper.ts
var init_IIntegrationEventMapper = __esm({
  "../../packages/integration/src/mapping/IIntegrationEventMapper.ts"() {
    "use strict";
  }
});

// ../../packages/integration/src/bus/IntegrationEventBus.ts
var IntegrationEventBus;
var init_IntegrationEventBus = __esm({
  "../../packages/integration/src/bus/IntegrationEventBus.ts"() {
    "use strict";
    IntegrationEventBus = class {
      constructor() {
        this.handlers = /* @__PURE__ */ new Map();
      }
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
  }
});

// ../../packages/integration/src/registry/EventRegistry.ts
var EventRegistry;
var init_EventRegistry = __esm({
  "../../packages/integration/src/registry/EventRegistry.ts"() {
    "use strict";
    EventRegistry = class {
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
    EventRegistry.entries = /* @__PURE__ */ new Map();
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
  }
});

// ../../packages/integration/src/index.ts
var init_src3 = __esm({
  "../../packages/integration/src/index.ts"() {
    "use strict";
    init_IntegrationEvent();
    init_PublicEvents();
    init_IIntegrationEventMapper();
    init_IntegrationEventBus();
    init_EventRegistry();
  }
});

// ../../packages/procurement/src/integration/GoodsReceiptMapper.ts
var GoodsReceiptMapper;
var init_GoodsReceiptMapper = __esm({
  "../../packages/procurement/src/integration/GoodsReceiptMapper.ts"() {
    "use strict";
    init_src3();
    init_ProcurementEvents();
    GoodsReceiptMapper = class {
      canMap(domainEvent) {
        return domainEvent instanceof GoodsReceiptCompleted;
      }
      map(domainEvent) {
        if (!this.canMap(domainEvent)) {
          throw new Error(`Cannot map event type ${domainEvent.constructor.name}`);
        }
        const event = domainEvent;
        return new GoodsReceiptCompletedIntegrationEvent(
          event.eventId,
          {
            grnId: event.grnId,
            supplierId: event.supplierId,
            totalValueDecimal: event.totalValueDecimal,
            purchaseOrderId: event.purchaseOrderId,
            businessId: event.businessId,
            tenantId: event.tenantId,
            documentNumber: event.documentNumber,
            items: event.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitCost: item.unitCost,
              locationId: item.locationId
            }))
          },
          event.metadata.correlationId || event.eventId,
          event.metadata.causationId || event.eventId,
          event.tenantId,
          event.businessId,
          event.occurredAt.getTime()
        );
      }
      supportedVersion() {
        return 1;
      }
    };
  }
});

// ../../packages/procurement/src/use-cases/ProcessGoodsReceipt.ts
var GoodsReceiptFactory, PurchaseOrderReceiptService, SupplierAccountingService, GoodsReceiptApplicationService, ProcessGoodsReceiptHandler, ProcessGoodsReceiptWorkflow;
var init_ProcessGoodsReceipt = __esm({
  "../../packages/procurement/src/use-cases/ProcessGoodsReceipt.ts"() {
    "use strict";
    init_GoodsReceiptNote();
    init_SupplierAccountingEntry();
    init_ProcurementPolicies();
    init_src2();
    init_src();
    init_ProcurementEvents();
    init_Exceptions();
    init_src3();
    init_GoodsReceiptMapper();
    GoodsReceiptFactory = class {
      static create(command, idGenerator, now) {
        const grnCreatedEventId = idGenerator.generateUuid();
        const grn = GoodsReceiptNote.create(
          command.documentId,
          command.tenantId,
          command.businessId,
          command.supplierId,
          command.documentNumber,
          command.purchaseOrderId,
          command.performedBy,
          grnCreatedEventId,
          now
        );
        for (const item of command.items) {
          const qty = Quantity.fromDecimal(item.quantity, "pcs", 0);
          const cost = Money.fromDecimal(item.unitCost, "INR");
          const grnLineId = idGenerator.generateUuid();
          const grnLineAddedEventId = idGenerator.generateUuid();
          grn.addLine(grnLineId, item.productId, qty, cost, item.poLineId, grnLineAddedEventId);
        }
        return grn;
      }
    };
    PurchaseOrderReceiptService = class {
      constructor(poRepo, idGenerator) {
        this.poRepo = poRepo;
        this.idGenerator = idGenerator;
      }
      async processReceipt(poId, items, tx) {
        const po = await this.poRepo.findById(poId);
        if (!po) throw new PurchaseOrderNotFoundException(poId);
        const validationList = items.map((i) => ({
          productId: i.productId,
          quantity: Quantity.fromDecimal(i.quantity, "pcs", 0)
        }));
        ProcurementPolicies.validateReceiptAgainstPO(po, validationList);
        const updates = items.map((i) => ({
          productId: i.productId,
          quantity: Quantity.fromDecimal(i.quantity, "pcs", 0)
        }));
        const poReceiptEventId = this.idGenerator.generateUuid();
        po.recordReceipt(updates, poReceiptEventId);
        await this.poRepo.save(po, void 0, tx);
      }
    };
    SupplierAccountingService = class {
      constructor(supplierRepo, supplierAccountingRepo, idGenerator) {
        this.supplierRepo = supplierRepo;
        this.supplierAccountingRepo = supplierAccountingRepo;
        this.idGenerator = idGenerator;
      }
      async recordGoodsReceiptLiability(supplierId, grnId, grnDocNum, tenantId, amount, now, tx) {
        const supplier = await this.supplierRepo.findById(supplierId);
        if (!supplier) throw new SupplierNotFoundException(supplierId);
        const supplierEventId = this.idGenerator.generateUuid();
        supplier.recordLiability(grnId, amount, supplierEventId, now);
        await this.supplierRepo.save(supplier, void 0, tx);
        const supplierAccountingId = this.idGenerator.generateUuid();
        const entry = new SupplierAccountingEntry(supplierAccountingId, {
          id: supplierAccountingId,
          tenantId,
          supplierId,
          type: "INVOICE",
          amount,
          referenceType: "GRN" /* GRN */,
          referenceId: grnId,
          reason: `Purchase Receipt invoice: ${grnDocNum}`,
          occurredAt: now
        });
        await this.supplierAccountingRepo.save(entry, void 0, tx);
      }
    };
    GoodsReceiptApplicationService = class {
      constructor(supplierRepo, supplierAccountingRepo, poRepo, grnRepo, inspectionPolicy, eventBus2, integrationEventBus, idGenerator, clock, uow, poReceiptService, supplierAccountingService) {
        this.supplierRepo = supplierRepo;
        this.supplierAccountingRepo = supplierAccountingRepo;
        this.poRepo = poRepo;
        this.grnRepo = grnRepo;
        this.inspectionPolicy = inspectionPolicy;
        this.eventBus = eventBus2;
        this.integrationEventBus = integrationEventBus;
        this.idGenerator = idGenerator;
        this.clock = clock;
        this.uow = uow;
        this.poReceiptService = poReceiptService;
        this.supplierAccountingService = supplierAccountingService;
      }
      async processReceipt(command) {
        const now = this.clock.currentTime().getTime();
        const supplier = await this.supplierRepo.findById(command.supplierId);
        if (!supplier) throw new SupplierNotFoundException(command.supplierId);
        if (command.purchaseOrderId) {
          const po = await this.poRepo.findById(command.purchaseOrderId);
          if (!po) throw new PurchaseOrderNotFoundException(command.purchaseOrderId);
          const validationList = command.items.map((i) => ({
            productId: i.productId,
            quantity: Quantity.fromDecimal(i.quantity, "pcs", 0)
          }));
          ProcurementPolicies.validateReceiptAgainstPO(po, validationList);
        }
        let completionEvent = null;
        await this.uow.execute(async (tx) => {
          const grn = GoodsReceiptFactory.create(command, this.idGenerator, now);
          const receivedEventId = this.idGenerator.generateUuid();
          grn.receive(receivedEventId);
          const decision = await this.inspectionPolicy.evaluate(grn);
          if (!decision.autoInspect) {
            await this.grnRepo.save(grn, void 0, tx);
            return;
          }
          const inspections = command.items.map((item) => ({
            productId: item.productId,
            accepted: Quantity.fromDecimal(item.quantity, "pcs", 0),
            rejected: new Quantity(0, "pcs", 0),
            damaged: new Quantity(0, "pcs", 0),
            quarantine: new Quantity(0, "pcs", 0)
          }));
          const inspectedEventId = this.idGenerator.generateUuid();
          grn.inspect(inspections, inspectedEventId);
          const grnEventId = this.idGenerator.generateUuid();
          grn.complete(grnEventId, now);
          const grnEvents = grn.getDomainEvents();
          const tempCompletionEvent = grnEvents.find((e) => e instanceof GoodsReceiptCompleted);
          if (tempCompletionEvent) {
            completionEvent = tempCompletionEvent;
          }
          await this.grnRepo.save(grn, void 0, tx);
          if (command.purchaseOrderId) {
            await this.poReceiptService.processReceipt(command.purchaseOrderId, command.items, tx);
          }
          const grnTotalValue = grn.totalValue();
          await this.supplierAccountingService.recordGoodsReceiptLiability(
            command.supplierId,
            grn.id,
            grn.documentNumber(),
            command.tenantId,
            grnTotalValue,
            now,
            tx
          );
        });
        if (completionEvent) {
          await this.eventBus.publish(completionEvent);
          const mapper = new GoodsReceiptMapper();
          const integrationEvent = mapper.map(completionEvent);
          await this.integrationEventBus.publish(integrationEvent);
        }
      }
    };
    ProcessGoodsReceiptHandler = class {
      constructor(appService) {
        this.appService = appService;
      }
      async handle(command) {
        await this.appService.processReceipt(command);
      }
    };
    ProcessGoodsReceiptWorkflow = class {
      constructor(supplierRepo, supplierAccountingRepo, poRepo, grnRepo, inspectionPolicy, eventBus2, idGenerator, clock, uow, integrationEventBus = new IntegrationEventBus()) {
        const poReceiptService = new PurchaseOrderReceiptService(poRepo, idGenerator);
        const supplierAccountingService = new SupplierAccountingService(supplierRepo, supplierAccountingRepo, idGenerator);
        this.appService = new GoodsReceiptApplicationService(
          supplierRepo,
          supplierAccountingRepo,
          poRepo,
          grnRepo,
          inspectionPolicy,
          eventBus2,
          integrationEventBus,
          idGenerator,
          clock,
          uow,
          poReceiptService,
          supplierAccountingService
        );
      }
      async execute(command) {
        await this.appService.processReceipt(command);
      }
    };
  }
});

// ../../packages/procurement/src/index.ts
var src_exports = {};
__export(src_exports, {
  AlwaysInspectRule: () => AlwaysInspectRule,
  DocumentNumberSpecification: () => DocumentNumberSpecification,
  DuplicateProductLineException: () => DuplicateProductLineException,
  GoodsReceiptAlreadyCompletedException: () => GoodsReceiptAlreadyCompletedException,
  GoodsReceiptApplicationService: () => GoodsReceiptApplicationService,
  GoodsReceiptCompleted: () => GoodsReceiptCompleted,
  GoodsReceiptFactory: () => GoodsReceiptFactory,
  GoodsReceiptMapper: () => GoodsReceiptMapper,
  GoodsReceiptNote: () => GoodsReceiptNote,
  GoodsReceiptNoteCreated: () => GoodsReceiptNoteCreated,
  GoodsReceiptNoteInspected: () => GoodsReceiptNoteInspected,
  GoodsReceiptNoteLine: () => GoodsReceiptNoteLine,
  GoodsReceiptNoteLineAdded: () => GoodsReceiptNoteLineAdded,
  GoodsReceiptNoteReceived: () => GoodsReceiptNoteReceived,
  InvalidPurchaseOrderStateException: () => InvalidPurchaseOrderStateException,
  NegativeSupplierBalanceException: () => NegativeSupplierBalanceException,
  OverReceiveQuantityException: () => OverReceiveQuantityException,
  ProcessGoodsReceiptHandler: () => ProcessGoodsReceiptHandler,
  ProcessGoodsReceiptWorkflow: () => ProcessGoodsReceiptWorkflow,
  ProcurementPolicies: () => ProcurementPolicies,
  PurchaseOrder: () => PurchaseOrder,
  PurchaseOrderApproved: () => PurchaseOrderApproved,
  PurchaseOrderCancelled: () => PurchaseOrderCancelled,
  PurchaseOrderCreated: () => PurchaseOrderCreated,
  PurchaseOrderLine: () => PurchaseOrderLine,
  PurchaseOrderLineAdded: () => PurchaseOrderLineAdded,
  PurchaseOrderNotFoundException: () => PurchaseOrderNotFoundException,
  PurchaseOrderReceiptRecorded: () => PurchaseOrderReceiptRecorded,
  PurchaseOrderReceiptService: () => PurchaseOrderReceiptService,
  PurchaseOrderStatusSpecification: () => PurchaseOrderStatusSpecification,
  StandardGoodsInspectionPolicy: () => StandardGoodsInspectionPolicy,
  Supplier: () => Supplier,
  SupplierAccountingEntry: () => SupplierAccountingEntry,
  SupplierAccountingService: () => SupplierAccountingService,
  SupplierCreated: () => SupplierCreated,
  SupplierIdSpecification: () => SupplierIdSpecification,
  SupplierLiabilityRecorded: () => SupplierLiabilityRecorded,
  SupplierNotFoundException: () => SupplierNotFoundException,
  SupplierPaymentRecorded: () => SupplierPaymentRecorded,
  SupplierRatingInspectionRule: () => SupplierRatingInspectionRule,
  SupplierReferenceType: () => SupplierReferenceType,
  TenantIdSpecification: () => TenantIdSpecification
});
var init_src4 = __esm({
  "../../packages/procurement/src/index.ts"() {
    "use strict";
    init_Supplier();
    init_SupplierAccountingEntry();
    init_PurchaseOrder();
    init_GoodsReceiptNote();
    init_ProcurementPolicies();
    init_Exceptions();
    init_Specifications();
    init_ProcurementEvents();
    init_IGoodsInspectionPolicy();
    init_StandardGoodsInspectionPolicy();
    init_ISupplierRepository();
    init_ISupplierAccountingRepository();
    init_IPurchaseOrderRepository();
    init_IGoodsReceiptNoteRepository();
    init_GoodsReceiptMapper();
    init_ProcessGoodsReceipt();
  }
});

// ../../node_modules/.pnpm/bcrypt@5.1.1/node_modules/bcrypt/promises.js
var require_promises = __commonJS({
  "../../node_modules/.pnpm/bcrypt@5.1.1/node_modules/bcrypt/promises.js"(exports2, module2) {
    "use strict";
    var Promise2 = global.Promise;
    module2.exports.promise = function(fn, context, args) {
      if (!Array.isArray(args)) {
        args = Array.prototype.slice.call(args);
      }
      if (typeof fn !== "function") {
        return Promise2.reject(new Error("fn must be a function"));
      }
      return new Promise2(function(resolve, reject) {
        args.push(function(err, data) {
          if (err) {
            reject(err);
          } else {
            resolve(data);
          }
        });
        fn.apply(context, args);
      });
    };
    module2.exports.reject = function(err) {
      return Promise2.reject(err);
    };
    module2.exports.use = function(promise) {
      Promise2 = promise;
    };
  }
});

// ../../node_modules/.pnpm/bcrypt@5.1.1/node_modules/bcrypt/bcrypt.js
var require_bcrypt = __commonJS({
  "../../node_modules/.pnpm/bcrypt@5.1.1/node_modules/bcrypt/bcrypt.js"(exports2, module2) {
    "use strict";
    var nodePreGyp = require("@mapbox/node-pre-gyp");
    var path3 = require("path");
    var binding_path = nodePreGyp.find(path3.resolve(path3.join(__dirname, "./package.json")));
    var bindings = require(binding_path);
    var crypto2 = require("crypto");
    var promises = require_promises();
    module2.exports.genSaltSync = function genSaltSync(rounds, minor) {
      if (!rounds) {
        rounds = 10;
      } else if (typeof rounds !== "number") {
        throw new Error("rounds must be a number");
      }
      if (!minor) {
        minor = "b";
      } else if (minor !== "b" && minor !== "a") {
        throw new Error('minor must be either "a" or "b"');
      }
      return bindings.gen_salt_sync(minor, rounds, crypto2.randomBytes(16));
    };
    module2.exports.genSalt = function genSalt(rounds, minor, cb) {
      var error;
      if (typeof arguments[0] === "function") {
        cb = arguments[0];
        rounds = 10;
        minor = "b";
      } else if (typeof arguments[1] === "function") {
        cb = arguments[1];
        minor = "b";
      }
      if (!cb) {
        return promises.promise(genSalt, this, [rounds, minor]);
      }
      if (!rounds) {
        rounds = 10;
      } else if (typeof rounds !== "number") {
        error = new Error("rounds must be a number");
        return process.nextTick(function() {
          cb(error);
        });
      }
      if (!minor) {
        minor = "b";
      } else if (minor !== "b" && minor !== "a") {
        error = new Error('minor must be either "a" or "b"');
        return process.nextTick(function() {
          cb(error);
        });
      }
      crypto2.randomBytes(16, function(error2, randomBytes) {
        if (error2) {
          cb(error2);
          return;
        }
        bindings.gen_salt(minor, rounds, randomBytes, cb);
      });
    };
    module2.exports.hashSync = function hashSync(data, salt) {
      if (data == null || salt == null) {
        throw new Error("data and salt arguments required");
      }
      if (!(typeof data === "string" || data instanceof Buffer) || typeof salt !== "string" && typeof salt !== "number") {
        throw new Error("data must be a string or Buffer and salt must either be a salt string or a number of rounds");
      }
      if (typeof salt === "number") {
        salt = module2.exports.genSaltSync(salt);
      }
      return bindings.encrypt_sync(data, salt);
    };
    module2.exports.hash = function hash(data, salt, cb) {
      var error;
      if (typeof data === "function") {
        error = new Error("data must be a string or Buffer and salt must either be a salt string or a number of rounds");
        return process.nextTick(function() {
          data(error);
        });
      }
      if (typeof salt === "function") {
        error = new Error("data must be a string or Buffer and salt must either be a salt string or a number of rounds");
        return process.nextTick(function() {
          salt(error);
        });
      }
      if (cb && typeof cb !== "function") {
        return promises.reject(new Error("cb must be a function or null to return a Promise"));
      }
      if (!cb) {
        return promises.promise(hash, this, [data, salt]);
      }
      if (data == null || salt == null) {
        error = new Error("data and salt arguments required");
        return process.nextTick(function() {
          cb(error);
        });
      }
      if (!(typeof data === "string" || data instanceof Buffer) || typeof salt !== "string" && typeof salt !== "number") {
        error = new Error("data must be a string or Buffer and salt must either be a salt string or a number of rounds");
        return process.nextTick(function() {
          cb(error);
        });
      }
      if (typeof salt === "number") {
        return module2.exports.genSalt(salt, function(err, salt2) {
          return bindings.encrypt(data, salt2, cb);
        });
      }
      return bindings.encrypt(data, salt, cb);
    };
    module2.exports.compareSync = function compareSync(data, hash) {
      if (data == null || hash == null) {
        throw new Error("data and hash arguments required");
      }
      if (!(typeof data === "string" || data instanceof Buffer) || typeof hash !== "string") {
        throw new Error("data must be a string or Buffer and hash must be a string");
      }
      return bindings.compare_sync(data, hash);
    };
    module2.exports.compare = function compare(data, hash, cb) {
      var error;
      if (typeof data === "function") {
        error = new Error("data and hash arguments required");
        return process.nextTick(function() {
          data(error);
        });
      }
      if (typeof hash === "function") {
        error = new Error("data and hash arguments required");
        return process.nextTick(function() {
          hash(error);
        });
      }
      if (cb && typeof cb !== "function") {
        return promises.reject(new Error("cb must be a function or null to return a Promise"));
      }
      if (!cb) {
        return promises.promise(compare, this, [data, hash]);
      }
      if (data == null || hash == null) {
        error = new Error("data and hash arguments required");
        return process.nextTick(function() {
          cb(error);
        });
      }
      if (!(typeof data === "string" || data instanceof Buffer) || typeof hash !== "string") {
        error = new Error("data and hash must be strings");
        return process.nextTick(function() {
          cb(error);
        });
      }
      return bindings.compare(data, hash, cb);
    };
    module2.exports.getRounds = function getRounds(hash) {
      if (hash == null) {
        throw new Error("hash argument required");
      }
      if (typeof hash !== "string") {
        throw new Error("hash must be a string");
      }
      return bindings.get_rounds(hash);
    };
  }
});

// src/server.ts
var import_fastify = __toESM(require("fastify"));
var import_cors = __toESM(require("@fastify/cors"));
var import_fastify_type_provider_zod = require("fastify-type-provider-zod");

// src/plugins/db.ts
var import_pglite = require("@electric-sql/pglite");
var import_path = __toESM(require("path"));
var import_fastify_plugin = __toESM(require_plugin());
var db_default = (0, import_fastify_plugin.default)(async (fastify2, opts) => {
  const dbDir2 = import_path.default.resolve(__dirname, "../../../../packages/database/local_db");
  const pglite = new import_pglite.PGlite(dbDir2);
  await pglite.waitReady;
  const dbPool = {
    async query(text2, params = []) {
      return pglite.query(text2, params);
    }
  };
  fastify2.decorate("dbPool", dbPool);
  fastify2.log.info(`[DB] Connected to shared PGlite at ${dbDir2}`);
});

// src/plugins/auth.ts
var import_fastify_plugin2 = __toESM(require_plugin());
var import_jsonwebtoken = __toESM(require("jsonwebtoken"));
var auth_default = (0, import_fastify_plugin2.default)(async (fastify2, opts) => {
  fastify2.decorateRequest("user", null);
  fastify2.addHook("preHandler", async (request, reply) => {
  });
});
var verifyAuth = async (request, reply) => {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    request.user = { userId: 1, businessId: 1, role: "admin", businessPlan: "free" };
    return;
  }
  const token = authHeader.split(" ")[1];
  const JWT_SECRET = process.env.JWT_SECRET || "stockbhandar_secret_mvp";
  try {
    const decoded = import_jsonwebtoken.default.verify(token, JWT_SECRET);
    request.user = decoded;
  } catch (error) {
    return reply.status(401).send({ error: "Invalid or expired token" });
  }
};

// src/registry.ts
var import_fastify_plugin3 = __toESM(require_plugin());
var import_repositories = require("@app/repositories");
var import_master_data = require("@app/master-data");
var import_inventory = require("@app/inventory");
var import_events = require("@app/events");
var import_inventory2 = require("@app/inventory");
var registry_default = (0, import_fastify_plugin3.default)(async (fastify2, opts) => {
  if (!fastify2.dbPool) {
    throw new Error("Database pool not initialized. Register db plugin first.");
  }
  const productRepo = new import_repositories.PgProductRepository();
  const saleRepo = new import_repositories.PgSaleRepository(fastify2.dbPool, fastify2.log);
  const inventoryRepo = new import_repositories.PgInventoryRepository();
  const customerRepo = new import_repositories.PgCustomerRepository(fastify2.dbPool, fastify2.log);
  const sessionRepo = new import_repositories.PgSessionRepository(fastify2.dbPool, fastify2.log);
  const dashboardRepo = new import_repositories.PgDashboardRepository(fastify2.dbPool, fastify2.log);
  const syncRepo = new import_repositories.PgSyncRepository(fastify2.dbPool, fastify2.log);
  const teamRepo = new import_repositories.PgTeamRepository(fastify2.dbPool, fastify2.log);
  const userRepo = new import_repositories.PgUserRepository(fastify2.dbPool, fastify2.log);
  const supplierRepo = new import_repositories.PgSupplierRepository(fastify2.dbPool, fastify2.log);
  const settingsRepo = new import_repositories.PgSettingsRepository(fastify2.dbPool, fastify2.log);
  const returnRepo = new import_repositories.PgReturnRepository(fastify2.dbPool, fastify2.log);
  const reportRepo = new import_repositories.PgReportRepository(fastify2.dbPool, fastify2.log);
  const invoiceRepo = new import_repositories.PgInvoiceRepository(fastify2.dbPool, fastify2.log);
  const expenseRepo = new import_repositories.PgExpenseRepository(fastify2.dbPool, fastify2.log);
  const unitRepo = new import_repositories.PgUnitRepository();
  const categoryRepo = new import_repositories.PgCategoryRepository();
  const brandRepo = new import_repositories.PgBrandRepository();
  const taxRateRepo = new import_repositories.PgTaxRateRepository();
  const priceListRepo = new import_repositories.PgPriceListRepository();
  const eventBus2 = new import_events.InMemoryEventBus();
  const inventoryTransactionService = new import_inventory.InventoryTransactionService(inventoryRepo);
  const inventoryService = new import_inventory.InventoryService(productRepo, inventoryRepo);
  const createUnit = new import_master_data.CreateUnit(unitRepo, eventBus2);
  const updateUnit = new import_master_data.UpdateUnit(unitRepo, eventBus2);
  const archiveUnit = new import_master_data.ArchiveUnit(unitRepo, eventBus2);
  const searchUnits = new import_master_data.SearchUnits(unitRepo);
  const getUnit = new import_master_data.GetUnit(unitRepo);
  const createCategory = new import_master_data.CreateCategory(categoryRepo, brandRepo, taxRateRepo, priceListRepo, eventBus2);
  const updateCategory = new import_master_data.UpdateCategory(categoryRepo, eventBus2);
  const archiveCategory = new import_master_data.ArchiveCategory(categoryRepo, eventBus2);
  const searchCategories = new import_master_data.SearchCategories(categoryRepo);
  const getCategory = new import_master_data.GetCategory(categoryRepo);
  const createBrand = new import_master_data.CreateBrand(brandRepo, eventBus2);
  const updateBrand = new import_master_data.UpdateBrand(brandRepo, eventBus2);
  const archiveBrand = new import_master_data.ArchiveBrand(brandRepo, eventBus2);
  const searchBrands = new import_master_data.SearchBrands(brandRepo);
  const getBrand = new import_master_data.GetBrand(brandRepo);
  const createTaxRate = new import_master_data.CreateTaxRate(taxRateRepo, eventBus2);
  const updateTaxRate = new import_master_data.UpdateTaxRate(taxRateRepo, eventBus2);
  const archiveTaxRate = new import_master_data.ArchiveTaxRate(taxRateRepo, eventBus2);
  const searchTaxRates = new import_master_data.SearchTaxRates(taxRateRepo);
  const getTaxRate = new import_master_data.GetTaxRate(taxRateRepo);
  const createPriceList = new import_master_data.CreatePriceList(priceListRepo, eventBus2);
  const updatePriceList = new import_master_data.UpdatePriceList(priceListRepo, eventBus2);
  const archivePriceList = new import_master_data.ArchivePriceList(priceListRepo, eventBus2);
  const searchPriceLists = new import_master_data.SearchPriceLists(priceListRepo);
  const getPriceList = new import_master_data.GetPriceList(priceListRepo);
  const createProduct = new import_inventory2.CreateProduct(productRepo, eventBus2);
  const updateProduct = new import_inventory2.UpdateProduct(productRepo, eventBus2);
  const receiveStock = new import_inventory2.ReceiveStock(inventoryRepo, productRepo, eventBus2);
  const adjustStock = new import_inventory2.AdjustStock(inventoryRepo, productRepo, eventBus2);
  const processGoodsReceiptWorkflow = new (init_src4(), __toCommonJS(src_exports)).ProcessGoodsReceiptWorkflow(
    {
      getPurchaseOrder: async () => null,
      savePurchaseOrder: async () => {
      },
      saveGoodsReceipt: async (grn) => ({ ...grn, id: Date.now() }),
      getSupplier: async () => ({
        id: 1,
        recordLiability: () => {
        }
      }),
      saveSupplier: async () => {
      },
      checkIdempotency: async () => false,
      saveIdempotencyKey: async () => {
      }
    },
    inventoryTransactionService,
    {
      generate: async () => `GRN-${Date.now()}`
    },
    eventBus2
  );
  fastify2.decorate("registry", {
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
    eventBus: eventBus2
  });
  fastify2.log.info("[Registry] Domain Repositories and Services initialized");
});

// src/routes/v2/sync.ts
var import_zod2 = require("zod");

// ../../packages/database/src/index.ts
var import_pglite4 = require("@electric-sql/pglite");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pglite/driver.js
var import_pglite3 = require("@electric-sql/pglite");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/entity.js
var entityKind = /* @__PURE__ */ Symbol.for("drizzle:entityKind");
function is(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind)) {
    throw new Error(
      `Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`
    );
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind in cls && cls[entityKind] === type[entityKind]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/logger.js
var _a;
_a = entityKind;
var ConsoleLogWriter = class {
  write(message) {
    console.log(message);
  }
};
__publicField(ConsoleLogWriter, _a, "ConsoleLogWriter");
var _a2;
_a2 = entityKind;
var DefaultLogger = class {
  constructor(config) {
    __publicField(this, "writer");
    this.writer = config?.writer ?? new ConsoleLogWriter();
  }
  logQuery(query, params) {
    const stringifiedParams = params.map((p) => {
      try {
        return JSON.stringify(p);
      } catch {
        return String(p);
      }
    });
    const paramsStr = stringifiedParams.length ? ` -- params: [${stringifiedParams.join(", ")}]` : "";
    this.writer.write(`Query: ${query}${paramsStr}`);
  }
};
__publicField(DefaultLogger, _a2, "DefaultLogger");
var _a3;
_a3 = entityKind;
var NoopLogger = class {
  logQuery() {
  }
};
__publicField(NoopLogger, _a3, "NoopLogger");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/query-promise.js
var _a4, _b;
_b = entityKind, _a4 = Symbol.toStringTag;
var QueryPromise = class {
  constructor() {
    __publicField(this, _a4, "QueryPromise");
  }
  catch(onRejected) {
    return this.then(void 0, onRejected);
  }
  finally(onFinally) {
    return this.then(
      (value) => {
        onFinally?.();
        return value;
      },
      (reason) => {
        onFinally?.();
        throw reason;
      }
    );
  }
  then(onFulfilled, onRejected) {
    return this.execute().then(onFulfilled, onRejected);
  }
};
__publicField(QueryPromise, _b, "QueryPromise");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/column.js
var _a5;
_a5 = entityKind;
var Column = class {
  constructor(table, config) {
    __publicField(this, "name");
    __publicField(this, "keyAsName");
    __publicField(this, "primary");
    __publicField(this, "notNull");
    __publicField(this, "default");
    __publicField(this, "defaultFn");
    __publicField(this, "onUpdateFn");
    __publicField(this, "hasDefault");
    __publicField(this, "isUnique");
    __publicField(this, "uniqueName");
    __publicField(this, "uniqueType");
    __publicField(this, "dataType");
    __publicField(this, "columnType");
    __publicField(this, "enumValues");
    __publicField(this, "generated");
    __publicField(this, "generatedIdentity");
    __publicField(this, "config");
    this.table = table;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  // ** @internal */
  shouldDisableInsert() {
    return this.config.generated !== void 0 && this.config.generated.type !== "byDefault";
  }
};
__publicField(Column, _a5, "Column");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/column-builder.js
var _a6;
_a6 = entityKind;
var ColumnBuilder = class {
  constructor(name, dataType, columnType) {
    __publicField(this, "config");
    /**
     * Alias for {@link $defaultFn}.
     */
    __publicField(this, "$default", this.$defaultFn);
    /**
     * Alias for {@link $onUpdateFn}.
     */
    __publicField(this, "$onUpdate", this.$onUpdateFn);
    this.config = {
      name,
      keyAsName: name === "",
      notNull: false,
      default: void 0,
      hasDefault: false,
      primaryKey: false,
      isUnique: false,
      uniqueName: void 0,
      uniqueType: void 0,
      dataType,
      columnType,
      generated: void 0
    };
  }
  /**
   * Changes the data type of the column. Commonly used with `json` columns. Also, useful for branded types.
   *
   * @example
   * ```ts
   * const users = pgTable('users', {
   * 	id: integer('id').$type<UserId>().primaryKey(),
   * 	details: json('details').$type<UserDetails>().notNull(),
   * });
   * ```
   */
  $type() {
    return this;
  }
  /**
   * Adds a `not null` clause to the column definition.
   *
   * Affects the `select` model of the table - columns *without* `not null` will be nullable on select.
   */
  notNull() {
    this.config.notNull = true;
    return this;
  }
  /**
   * Adds a `default <value>` clause to the column definition.
   *
   * Affects the `insert` model of the table - columns *with* `default` are optional on insert.
   *
   * If you need to set a dynamic default value, use {@link $defaultFn} instead.
   */
  default(value) {
    this.config.default = value;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a dynamic default value to the column.
   * The function will be called when the row is inserted, and the returned value will be used as the column value.
   *
   * **Note:** This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`.
   */
  $defaultFn(fn) {
    this.config.defaultFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a dynamic update value to the column.
   * The function will be called when the row is updated, and the returned value will be used as the column value if none is provided.
   * If no `default` (or `$defaultFn`) value is provided, the function will be called when the row is inserted as well, and the returned value will be used as the column value.
   *
   * **Note:** This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`.
   */
  $onUpdateFn(fn) {
    this.config.onUpdateFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a `primary key` clause to the column definition. This implicitly makes the column `not null`.
   *
   * In SQLite, `integer primary key` implicitly makes the column auto-incrementing.
   */
  primaryKey() {
    this.config.primaryKey = true;
    this.config.notNull = true;
    return this;
  }
  /** @internal Sets the name of the column to the key within the table definition if a name was not given. */
  setName(name) {
    if (this.config.name !== "") return;
    this.config.name = name;
  }
};
__publicField(ColumnBuilder, _a6, "ColumnBuilder");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/table.utils.js
var TableName = /* @__PURE__ */ Symbol.for("drizzle:Name");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/foreign-keys.js
var _a7;
_a7 = entityKind;
var ForeignKeyBuilder = class {
  constructor(config, actions) {
    /** @internal */
    __publicField(this, "reference");
    /** @internal */
    __publicField(this, "_onUpdate", "no action");
    /** @internal */
    __publicField(this, "_onDelete", "no action");
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action === void 0 ? "no action" : action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action === void 0 ? "no action" : action;
    return this;
  }
  /** @internal */
  build(table) {
    return new ForeignKey(table, this);
  }
};
__publicField(ForeignKeyBuilder, _a7, "PgForeignKeyBuilder");
var _a8;
_a8 = entityKind;
var ForeignKey = class {
  constructor(table, builder) {
    __publicField(this, "reference");
    __publicField(this, "onUpdate");
    __publicField(this, "onDelete");
    this.table = table;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName],
      ...columnNames,
      foreignColumns[0].table[TableName],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
};
__publicField(ForeignKey, _a8, "PgForeignKey");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/tracing-utils.js
function iife(fn, ...args) {
  return fn(...args);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/unique-constraint.js
function uniqueKeyName(table, columns) {
  return `${table[TableName]}_${columns.join("_")}_unique`;
}
var _a9;
_a9 = entityKind;
var UniqueConstraintBuilder = class {
  constructor(columns, name) {
    /** @internal */
    __publicField(this, "columns");
    /** @internal */
    __publicField(this, "nullsNotDistinctConfig", false);
    this.name = name;
    this.columns = columns;
  }
  nullsNotDistinct() {
    this.nullsNotDistinctConfig = true;
    return this;
  }
  /** @internal */
  build(table) {
    return new UniqueConstraint(table, this.columns, this.nullsNotDistinctConfig, this.name);
  }
};
__publicField(UniqueConstraintBuilder, _a9, "PgUniqueConstraintBuilder");
var _a10;
_a10 = entityKind;
var UniqueOnConstraintBuilder = class {
  constructor(name) {
    /** @internal */
    __publicField(this, "name");
    this.name = name;
  }
  on(...columns) {
    return new UniqueConstraintBuilder(columns, this.name);
  }
};
__publicField(UniqueOnConstraintBuilder, _a10, "PgUniqueOnConstraintBuilder");
var _a11;
_a11 = entityKind;
var UniqueConstraint = class {
  constructor(table, columns, nullsNotDistinct, name) {
    __publicField(this, "columns");
    __publicField(this, "name");
    __publicField(this, "nullsNotDistinct", false);
    this.table = table;
    this.columns = columns;
    this.name = name ?? uniqueKeyName(this.table, this.columns.map((column) => column.name));
    this.nullsNotDistinct = nullsNotDistinct;
  }
  getName() {
    return this.name;
  }
};
__publicField(UniqueConstraint, _a11, "PgUniqueConstraint");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/utils/array.js
function parsePgArrayValue(arrayString, startFrom, inQuotes) {
  for (let i = startFrom; i < arrayString.length; i++) {
    const char2 = arrayString[i];
    if (char2 === "\\") {
      i++;
      continue;
    }
    if (char2 === '"') {
      return [arrayString.slice(startFrom, i).replace(/\\/g, ""), i + 1];
    }
    if (inQuotes) {
      continue;
    }
    if (char2 === "," || char2 === "}") {
      return [arrayString.slice(startFrom, i).replace(/\\/g, ""), i];
    }
  }
  return [arrayString.slice(startFrom).replace(/\\/g, ""), arrayString.length];
}
function parsePgNestedArray(arrayString, startFrom = 0) {
  const result = [];
  let i = startFrom;
  let lastCharIsComma = false;
  while (i < arrayString.length) {
    const char2 = arrayString[i];
    if (char2 === ",") {
      if (lastCharIsComma || i === startFrom) {
        result.push("");
      }
      lastCharIsComma = true;
      i++;
      continue;
    }
    lastCharIsComma = false;
    if (char2 === "\\") {
      i += 2;
      continue;
    }
    if (char2 === '"') {
      const [value2, startFrom2] = parsePgArrayValue(arrayString, i + 1, true);
      result.push(value2);
      i = startFrom2;
      continue;
    }
    if (char2 === "}") {
      return [result, i + 1];
    }
    if (char2 === "{") {
      const [value2, startFrom2] = parsePgNestedArray(arrayString, i + 1);
      result.push(value2);
      i = startFrom2;
      continue;
    }
    const [value, newStartFrom] = parsePgArrayValue(arrayString, i, false);
    result.push(value);
    i = newStartFrom;
  }
  return [result, i];
}
function parsePgArray(arrayString) {
  const [result] = parsePgNestedArray(arrayString, 1);
  return result;
}
function makePgArray(array) {
  return `{${array.map((item) => {
    if (Array.isArray(item)) {
      return makePgArray(item);
    }
    if (typeof item === "string") {
      return `"${item.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
    }
    return `${item}`;
  }).join(",")}}`;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/common.js
var _a12, _b2;
var PgColumnBuilder = class extends (_b2 = ColumnBuilder, _a12 = entityKind, _b2) {
  constructor() {
    super(...arguments);
    __publicField(this, "foreignKeyConfigs", []);
  }
  array(size) {
    return new PgArrayBuilder(this.config.name, this, size);
  }
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name, config) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    this.config.uniqueType = config?.nulls;
    return this;
  }
  generatedAlwaysAs(as) {
    this.config.generated = {
      as,
      type: "always",
      mode: "stored"
    };
    return this;
  }
  /** @internal */
  buildForeignKeys(column, table) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return iife(
        (ref2, actions2) => {
          const builder = new ForeignKeyBuilder(() => {
            const foreignColumn = ref2();
            return { columns: [column], foreignColumns: [foreignColumn] };
          });
          if (actions2.onUpdate) {
            builder.onUpdate(actions2.onUpdate);
          }
          if (actions2.onDelete) {
            builder.onDelete(actions2.onDelete);
          }
          return builder.build(table);
        },
        ref,
        actions
      );
    });
  }
  /** @internal */
  buildExtraConfigColumn(table) {
    return new ExtraConfigColumn(table, this.config);
  }
};
__publicField(PgColumnBuilder, _a12, "PgColumnBuilder");
var _a13, _b3;
var PgColumn = class extends (_b3 = Column, _a13 = entityKind, _b3) {
  constructor(table, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName(table, [config.name]);
    }
    super(table, config);
    this.table = table;
  }
};
__publicField(PgColumn, _a13, "PgColumn");
var _a14, _b4;
var ExtraConfigColumn = class extends (_b4 = PgColumn, _a14 = entityKind, _b4) {
  constructor() {
    super(...arguments);
    __publicField(this, "indexConfig", {
      order: this.config.order ?? "asc",
      nulls: this.config.nulls ?? "last",
      opClass: this.config.opClass
    });
    __publicField(this, "defaultConfig", {
      order: "asc",
      nulls: "last",
      opClass: void 0
    });
  }
  getSQLType() {
    return this.getSQLType();
  }
  asc() {
    this.indexConfig.order = "asc";
    return this;
  }
  desc() {
    this.indexConfig.order = "desc";
    return this;
  }
  nullsFirst() {
    this.indexConfig.nulls = "first";
    return this;
  }
  nullsLast() {
    this.indexConfig.nulls = "last";
    return this;
  }
  /**
   * ### PostgreSQL documentation quote
   *
   * > An operator class with optional parameters can be specified for each column of an index.
   * The operator class identifies the operators to be used by the index for that column.
   * For example, a B-tree index on four-byte integers would use the int4_ops class;
   * this operator class includes comparison functions for four-byte integers.
   * In practice the default operator class for the column's data type is usually sufficient.
   * The main point of having operator classes is that for some data types, there could be more than one meaningful ordering.
   * For example, we might want to sort a complex-number data type either by absolute value or by real part.
   * We could do this by defining two operator classes for the data type and then selecting the proper class when creating an index.
   * More information about operator classes check:
   *
   * ### Useful links
   * https://www.postgresql.org/docs/current/sql-createindex.html
   *
   * https://www.postgresql.org/docs/current/indexes-opclass.html
   *
   * https://www.postgresql.org/docs/current/xindex.html
   *
   * ### Additional types
   * If you have the `pg_vector` extension installed in your database, you can use the
   * `vector_l2_ops`, `vector_ip_ops`, `vector_cosine_ops`, `vector_l1_ops`, `bit_hamming_ops`, `bit_jaccard_ops`, `halfvec_l2_ops`, `sparsevec_l2_ops` options, which are predefined types.
   *
   * **You can always specify any string you want in the operator class, in case Drizzle doesn't have it natively in its types**
   *
   * @param opClass
   * @returns
   */
  op(opClass) {
    this.indexConfig.opClass = opClass;
    return this;
  }
};
__publicField(ExtraConfigColumn, _a14, "ExtraConfigColumn");
var _a15;
_a15 = entityKind;
var IndexedColumn = class {
  constructor(name, keyAsName, type, indexConfig) {
    __publicField(this, "name");
    __publicField(this, "keyAsName");
    __publicField(this, "type");
    __publicField(this, "indexConfig");
    this.name = name;
    this.keyAsName = keyAsName;
    this.type = type;
    this.indexConfig = indexConfig;
  }
};
__publicField(IndexedColumn, _a15, "IndexedColumn");
var _a16, _b5;
var PgArrayBuilder = class extends (_b5 = PgColumnBuilder, _a16 = entityKind, _b5) {
  constructor(name, baseBuilder, size) {
    super(name, "array", "PgArray");
    this.config.baseBuilder = baseBuilder;
    this.config.size = size;
  }
  /** @internal */
  build(table) {
    const baseColumn = this.config.baseBuilder.build(table);
    return new PgArray(
      table,
      this.config,
      baseColumn
    );
  }
};
__publicField(PgArrayBuilder, _a16, "PgArrayBuilder");
var _a17, _b6;
var _PgArray = class _PgArray extends (_b6 = PgColumn, _a17 = entityKind, _b6) {
  constructor(table, config, baseColumn, range) {
    super(table, config);
    __publicField(this, "size");
    this.baseColumn = baseColumn;
    this.range = range;
    this.size = config.size;
  }
  getSQLType() {
    return `${this.baseColumn.getSQLType()}[${typeof this.size === "number" ? this.size : ""}]`;
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      value = parsePgArray(value);
    }
    return value.map((v) => this.baseColumn.mapFromDriverValue(v));
  }
  mapToDriverValue(value, isNestedArray = false) {
    const a = value.map(
      (v) => v === null ? null : is(this.baseColumn, _PgArray) ? this.baseColumn.mapToDriverValue(v, true) : this.baseColumn.mapToDriverValue(v)
    );
    if (isNestedArray) return a;
    return makePgArray(a);
  }
};
__publicField(_PgArray, _a17, "PgArray");
var PgArray = _PgArray;

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/enum.js
var _a18, _b7;
var PgEnumObjectColumnBuilder = class extends (_b7 = PgColumnBuilder, _a18 = entityKind, _b7) {
  constructor(name, enumInstance) {
    super(name, "string", "PgEnumObjectColumn");
    this.config.enum = enumInstance;
  }
  /** @internal */
  build(table) {
    return new PgEnumObjectColumn(
      table,
      this.config
    );
  }
};
__publicField(PgEnumObjectColumnBuilder, _a18, "PgEnumObjectColumnBuilder");
var _a19, _b8;
var PgEnumObjectColumn = class extends (_b8 = PgColumn, _a19 = entityKind, _b8) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "enum");
    __publicField(this, "enumValues", this.config.enum.enumValues);
    this.enum = config.enum;
  }
  getSQLType() {
    return this.enum.enumName;
  }
};
__publicField(PgEnumObjectColumn, _a19, "PgEnumObjectColumn");
var isPgEnumSym = /* @__PURE__ */ Symbol.for("drizzle:isPgEnum");
function isPgEnum(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym in obj && obj[isPgEnumSym] === true;
}
var _a20, _b9;
var PgEnumColumnBuilder = class extends (_b9 = PgColumnBuilder, _a20 = entityKind, _b9) {
  constructor(name, enumInstance) {
    super(name, "string", "PgEnumColumn");
    this.config.enum = enumInstance;
  }
  /** @internal */
  build(table) {
    return new PgEnumColumn(
      table,
      this.config
    );
  }
};
__publicField(PgEnumColumnBuilder, _a20, "PgEnumColumnBuilder");
var _a21, _b10;
var PgEnumColumn = class extends (_b10 = PgColumn, _a21 = entityKind, _b10) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "enum", this.config.enum);
    __publicField(this, "enumValues", this.config.enum.enumValues);
    this.enum = config.enum;
  }
  getSQLType() {
    return this.enum.enumName;
  }
};
__publicField(PgEnumColumn, _a21, "PgEnumColumn");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/subquery.js
var _a22;
_a22 = entityKind;
var Subquery = class {
  constructor(sql2, fields, alias, isWith = false, usedTables = []) {
    this._ = {
      brand: "Subquery",
      sql: sql2,
      selectedFields: fields,
      alias,
      isWith,
      usedTables
    };
  }
  // getSQL(): SQL<unknown> {
  // 	return new SQL([this]);
  // }
};
__publicField(Subquery, _a22, "Subquery");
var _a23, _b11;
var WithSubquery = class extends (_b11 = Subquery, _a23 = entityKind, _b11) {
};
__publicField(WithSubquery, _a23, "WithSubquery");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/version.js
var version = "0.45.2";

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/tracing.js
var otel;
var rawTracer;
var tracer = {
  startActiveSpan(name, fn) {
    if (!otel) {
      return fn();
    }
    if (!rawTracer) {
      rawTracer = otel.trace.getTracer("drizzle-orm", version);
    }
    return iife(
      (otel2, rawTracer2) => rawTracer2.startActiveSpan(
        name,
        (span) => {
          try {
            return fn(span);
          } catch (e) {
            span.setStatus({
              code: otel2.SpanStatusCode.ERROR,
              message: e instanceof Error ? e.message : "Unknown error"
              // eslint-disable-line no-instanceof/no-instanceof
            });
            throw e;
          } finally {
            span.end();
          }
        }
      ),
      otel,
      rawTracer
    );
  }
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/view-common.js
var ViewBaseConfig = /* @__PURE__ */ Symbol.for("drizzle:ViewBaseConfig");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/table.js
var Schema = /* @__PURE__ */ Symbol.for("drizzle:Schema");
var Columns = /* @__PURE__ */ Symbol.for("drizzle:Columns");
var ExtraConfigColumns = /* @__PURE__ */ Symbol.for("drizzle:ExtraConfigColumns");
var OriginalName = /* @__PURE__ */ Symbol.for("drizzle:OriginalName");
var BaseName = /* @__PURE__ */ Symbol.for("drizzle:BaseName");
var IsAlias = /* @__PURE__ */ Symbol.for("drizzle:IsAlias");
var ExtraConfigBuilder = /* @__PURE__ */ Symbol.for("drizzle:ExtraConfigBuilder");
var IsDrizzleTable = /* @__PURE__ */ Symbol.for("drizzle:IsDrizzleTable");
var _a24, _b12, _c, _d, _e, _f, _g, _h, _i, _j;
_j = entityKind, _i = TableName, _h = OriginalName, _g = Schema, _f = Columns, _e = ExtraConfigColumns, _d = BaseName, _c = IsAlias, _b12 = IsDrizzleTable, _a24 = ExtraConfigBuilder;
var Table = class {
  constructor(name, schema, baseName) {
    /**
     * @internal
     * Can be changed if the table is aliased.
     */
    __publicField(this, _i);
    /**
     * @internal
     * Used to store the original name of the table, before any aliasing.
     */
    __publicField(this, _h);
    /** @internal */
    __publicField(this, _g);
    /** @internal */
    __publicField(this, _f);
    /** @internal */
    __publicField(this, _e);
    /**
     *  @internal
     * Used to store the table name before the transformation via the `tableCreator` functions.
     */
    __publicField(this, _d);
    /** @internal */
    __publicField(this, _c, false);
    /** @internal */
    __publicField(this, _b12, true);
    /** @internal */
    __publicField(this, _a24);
    this[TableName] = this[OriginalName] = name;
    this[Schema] = schema;
    this[BaseName] = baseName;
  }
};
__publicField(Table, _j, "Table");
/** @internal */
__publicField(Table, "Symbol", {
  Name: TableName,
  Schema,
  OriginalName,
  Columns,
  ExtraConfigColumns,
  BaseName,
  IsAlias,
  ExtraConfigBuilder
});
function getTableName(table) {
  return table[TableName];
}
function getTableUniqueName(table) {
  return `${table[Schema] ?? "public"}.${table[TableName]}`;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/sql/sql.js
var _a25;
_a25 = entityKind;
var FakePrimitiveParam = class {
};
__publicField(FakePrimitiveParam, _a25, "FakePrimitiveParam");
function isSQLWrapper(value) {
  return value !== null && value !== void 0 && typeof value.getSQL === "function";
}
function mergeQueries(queries) {
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if (query.typings?.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}
var _a26;
_a26 = entityKind;
var StringChunk = class {
  constructor(value) {
    __publicField(this, "value");
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL([this]);
  }
};
__publicField(StringChunk, _a26, "StringChunk");
var _a27;
_a27 = entityKind;
var _SQL = class _SQL {
  constructor(queryChunks) {
    /** @internal */
    __publicField(this, "decoder", noopDecoder);
    __publicField(this, "shouldInlineParams", false);
    /** @internal */
    __publicField(this, "usedTables", []);
    this.queryChunks = queryChunks;
    for (const chunk of queryChunks) {
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        this.usedTables.push(
          schemaName === void 0 ? chunk[Table.Symbol.Name] : schemaName + "." + chunk[Table.Symbol.Name]
        );
      }
    }
  }
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span?.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries(chunks.map((chunk) => {
      if (is(chunk, StringChunk)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is(chunk, Name)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === void 0) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk(", "));
          }
        }
        result.push(new StringChunk(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is(chunk, _SQL)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        const tableName = chunk[Table.Symbol.Name];
        return {
          sql: schemaName === void 0 || chunk[IsAlias] ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is(chunk, Column)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias] || schemaName === void 0 ? escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is(chunk, View)) {
        const schemaName = chunk[ViewBaseConfig].schema;
        const viewName = chunk[ViewBaseConfig].name;
        return {
          sql: schemaName === void 0 || chunk[ViewBaseConfig].isAlias ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is(chunk, Param)) {
        if (is(chunk.value, Placeholder)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is(mappedValue, _SQL)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is(chunk, Placeholder)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is(chunk, _SQL.Aliased) && chunk.fieldAlias !== void 0) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is(chunk, Subquery)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk._.sql,
          new StringChunk(") "),
          new Name(chunk._.alias)
        ], config);
      }
      if (isPgEnum(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper(chunk)) {
        if (chunk.shouldOmitSQLParens?.()) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk.getSQL(),
          new StringChunk(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === void 0) {
      return this;
    }
    return new _SQL.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  /**
   * This method is used to conditionally include a part of the query.
   *
   * @param condition - Condition to check
   * @returns itself if the condition is `true`, otherwise `undefined`
   */
  if(condition) {
    return condition ? this : void 0;
  }
};
__publicField(_SQL, _a27, "SQL");
var SQL = _SQL;
var _a28;
_a28 = entityKind;
var Name = class {
  constructor(value) {
    __publicField(this, "brand");
    this.value = value;
  }
  getSQL() {
    return new SQL([this]);
  }
};
__publicField(Name, _a28, "Name");
function isDriverValueEncoder(value) {
  return typeof value === "object" && value !== null && "mapToDriverValue" in value && typeof value.mapToDriverValue === "function";
}
var noopDecoder = {
  mapFromDriverValue: (value) => value
};
var noopEncoder = {
  mapToDriverValue: (value) => value
};
var noopMapper = {
  ...noopDecoder,
  ...noopEncoder
};
var _a29;
_a29 = entityKind;
var Param = class {
  /**
   * @param value - Parameter value
   * @param encoder - Encoder to convert the value to a driver parameter
   */
  constructor(value, encoder = noopEncoder) {
    __publicField(this, "brand");
    this.value = value;
    this.encoder = encoder;
  }
  getSQL() {
    return new SQL([this]);
  }
};
__publicField(Param, _a29, "Param");
function sql(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk(strings[paramIndex + 1]));
  }
  return new SQL(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL([new StringChunk(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== void 0) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param(value, encoder);
  }
  sql2.param = param2;
})(sql || (sql = {}));
((SQL2) => {
  var _a161;
  _a161 = entityKind;
  const _Aliased = class _Aliased {
    constructor(sql2, fieldAlias) {
      /** @internal */
      __publicField(this, "isSelectionField", false);
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    getSQL() {
      return this.sql;
    }
    /** @internal */
    clone() {
      return new _Aliased(this.sql, this.fieldAlias);
    }
  };
  __publicField(_Aliased, _a161, "SQL.Aliased");
  let Aliased = _Aliased;
  SQL2.Aliased = Aliased;
})(SQL || (SQL = {}));
var _a30;
_a30 = entityKind;
var Placeholder = class {
  constructor(name2) {
    this.name = name2;
  }
  getSQL() {
    return new SQL([this]);
  }
};
__publicField(Placeholder, _a30, "Placeholder");
function fillPlaceholders(params, values) {
  return params.map((p) => {
    if (is(p, Placeholder)) {
      if (!(p.name in values)) {
        throw new Error(`No value for placeholder "${p.name}" was provided`);
      }
      return values[p.name];
    }
    if (is(p, Param) && is(p.value, Placeholder)) {
      if (!(p.value.name in values)) {
        throw new Error(`No value for placeholder "${p.value.name}" was provided`);
      }
      return p.encoder.mapToDriverValue(values[p.value.name]);
    }
    return p;
  });
}
var IsDrizzleView = /* @__PURE__ */ Symbol.for("drizzle:IsDrizzleView");
var _a31, _b13, _c2;
_c2 = entityKind, _b13 = ViewBaseConfig, _a31 = IsDrizzleView;
var View = class {
  constructor({ name: name2, schema, selectedFields, query }) {
    /** @internal */
    __publicField(this, _b13);
    /** @internal */
    __publicField(this, _a31, true);
    this[ViewBaseConfig] = {
      name: name2,
      originalName: name2,
      schema,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL([this]);
  }
};
__publicField(View, _c2, "View");
Column.prototype.getSQL = function() {
  return new SQL([this]);
};
Table.prototype.getSQL = function() {
  return new SQL([this]);
};
Subquery.prototype.getSQL = function() {
  return new SQL([this]);
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/alias.js
var _a32;
_a32 = entityKind;
var ColumnAliasProxyHandler = class {
  constructor(table) {
    this.table = table;
  }
  get(columnObj, prop) {
    if (prop === "table") {
      return this.table;
    }
    return columnObj[prop];
  }
};
__publicField(ColumnAliasProxyHandler, _a32, "ColumnAliasProxyHandler");
var _a33;
_a33 = entityKind;
var TableAliasProxyHandler = class {
  constructor(alias, replaceOriginalName) {
    this.alias = alias;
    this.replaceOriginalName = replaceOriginalName;
  }
  get(target, prop) {
    if (prop === Table.Symbol.IsAlias) {
      return true;
    }
    if (prop === Table.Symbol.Name) {
      return this.alias;
    }
    if (this.replaceOriginalName && prop === Table.Symbol.OriginalName) {
      return this.alias;
    }
    if (prop === ViewBaseConfig) {
      return {
        ...target[ViewBaseConfig],
        name: this.alias,
        isAlias: true
      };
    }
    if (prop === Table.Symbol.Columns) {
      const columns = target[Table.Symbol.Columns];
      if (!columns) {
        return columns;
      }
      const proxiedColumns = {};
      Object.keys(columns).map((key) => {
        proxiedColumns[key] = new Proxy(
          columns[key],
          new ColumnAliasProxyHandler(new Proxy(target, this))
        );
      });
      return proxiedColumns;
    }
    const value = target[prop];
    if (is(value, Column)) {
      return new Proxy(value, new ColumnAliasProxyHandler(new Proxy(target, this)));
    }
    return value;
  }
};
__publicField(TableAliasProxyHandler, _a33, "TableAliasProxyHandler");
var _a34;
_a34 = entityKind;
var RelationTableAliasProxyHandler = class {
  constructor(alias) {
    this.alias = alias;
  }
  get(target, prop) {
    if (prop === "sourceTable") {
      return aliasedTable(target.sourceTable, this.alias);
    }
    return target[prop];
  }
};
__publicField(RelationTableAliasProxyHandler, _a34, "RelationTableAliasProxyHandler");
function aliasedTable(table, tableAlias) {
  return new Proxy(table, new TableAliasProxyHandler(tableAlias, false));
}
function aliasedTableColumn(column, tableAlias) {
  return new Proxy(
    column,
    new ColumnAliasProxyHandler(new Proxy(column.table, new TableAliasProxyHandler(tableAlias, false)))
  );
}
function mapColumnsInAliasedSQLToAlias(query, alias) {
  return new SQL.Aliased(mapColumnsInSQLToAlias(query.sql, alias), query.fieldAlias);
}
function mapColumnsInSQLToAlias(query, alias) {
  return sql.join(query.queryChunks.map((c) => {
    if (is(c, Column)) {
      return aliasedTableColumn(c, alias);
    }
    if (is(c, SQL)) {
      return mapColumnsInSQLToAlias(c, alias);
    }
    if (is(c, SQL.Aliased)) {
      return mapColumnsInAliasedSQLToAlias(c, alias);
    }
    return c;
  }));
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/selection-proxy.js
var _a35;
_a35 = entityKind;
var _SelectionProxyHandler = class _SelectionProxyHandler {
  constructor(config) {
    __publicField(this, "config");
    this.config = { ...config };
  }
  get(subquery, prop) {
    if (prop === "_") {
      return {
        ...subquery["_"],
        selectedFields: new Proxy(
          subquery._.selectedFields,
          this
        )
      };
    }
    if (prop === ViewBaseConfig) {
      return {
        ...subquery[ViewBaseConfig],
        selectedFields: new Proxy(
          subquery[ViewBaseConfig].selectedFields,
          this
        )
      };
    }
    if (typeof prop === "symbol") {
      return subquery[prop];
    }
    const columns = is(subquery, Subquery) ? subquery._.selectedFields : is(subquery, View) ? subquery[ViewBaseConfig].selectedFields : subquery;
    const value = columns[prop];
    if (is(value, SQL.Aliased)) {
      if (this.config.sqlAliasedBehavior === "sql" && !value.isSelectionField) {
        return value.sql;
      }
      const newValue = value.clone();
      newValue.isSelectionField = true;
      return newValue;
    }
    if (is(value, SQL)) {
      if (this.config.sqlBehavior === "sql") {
        return value;
      }
      throw new Error(
        `You tried to reference "${prop}" field from a subquery, which is a raw SQL field, but it doesn't have an alias declared. Please add an alias to the field using ".as('alias')" method.`
      );
    }
    if (is(value, Column)) {
      if (this.config.alias) {
        return new Proxy(
          value,
          new ColumnAliasProxyHandler(
            new Proxy(
              value.table,
              new TableAliasProxyHandler(this.config.alias, this.config.replaceOriginalName ?? false)
            )
          )
        );
      }
      return value;
    }
    if (typeof value !== "object" || value === null) {
      return value;
    }
    return new Proxy(value, new _SelectionProxyHandler(this.config));
  }
};
__publicField(_SelectionProxyHandler, _a35, "SelectionProxyHandler");
var SelectionProxyHandler = _SelectionProxyHandler;

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/utils.js
function mapResultRow(columns, row, joinsNotNullableMap) {
  const nullifyMap = {};
  const result = columns.reduce(
    (result2, { path: path3, field }, columnIndex) => {
      let decoder;
      if (is(field, Column)) {
        decoder = field;
      } else if (is(field, SQL)) {
        decoder = field.decoder;
      } else if (is(field, Subquery)) {
        decoder = field._.sql.decoder;
      } else {
        decoder = field.sql.decoder;
      }
      let node = result2;
      for (const [pathChunkIndex, pathChunk] of path3.entries()) {
        if (pathChunkIndex < path3.length - 1) {
          if (!(pathChunk in node)) {
            node[pathChunk] = {};
          }
          node = node[pathChunk];
        } else {
          const rawValue = row[columnIndex];
          const value = node[pathChunk] = rawValue === null ? null : decoder.mapFromDriverValue(rawValue);
          if (joinsNotNullableMap && is(field, Column) && path3.length === 2) {
            const objectName = path3[0];
            if (!(objectName in nullifyMap)) {
              nullifyMap[objectName] = value === null ? getTableName(field.table) : false;
            } else if (typeof nullifyMap[objectName] === "string" && nullifyMap[objectName] !== getTableName(field.table)) {
              nullifyMap[objectName] = false;
            }
          }
        }
      }
      return result2;
    },
    {}
  );
  if (joinsNotNullableMap && Object.keys(nullifyMap).length > 0) {
    for (const [objectName, tableName] of Object.entries(nullifyMap)) {
      if (typeof tableName === "string" && !joinsNotNullableMap[tableName]) {
        result[objectName] = null;
      }
    }
  }
  return result;
}
function orderSelectedFields(fields, pathPrefix) {
  return Object.entries(fields).reduce((result, [name, field]) => {
    if (typeof name !== "string") {
      return result;
    }
    const newPath = pathPrefix ? [...pathPrefix, name] : [name];
    if (is(field, Column) || is(field, SQL) || is(field, SQL.Aliased) || is(field, Subquery)) {
      result.push({ path: newPath, field });
    } else if (is(field, Table)) {
      result.push(...orderSelectedFields(field[Table.Symbol.Columns], newPath));
    } else {
      result.push(...orderSelectedFields(field, newPath));
    }
    return result;
  }, []);
}
function haveSameKeys(left, right) {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) {
    return false;
  }
  for (const [index, key] of leftKeys.entries()) {
    if (key !== rightKeys[index]) {
      return false;
    }
  }
  return true;
}
function mapUpdateSet(table, values) {
  const entries = Object.entries(values).filter(([, value]) => value !== void 0).map(([key, value]) => {
    if (is(value, SQL) || is(value, Column)) {
      return [key, value];
    } else {
      return [key, new Param(value, table[Table.Symbol.Columns][key])];
    }
  });
  if (entries.length === 0) {
    throw new Error("No values to set");
  }
  return Object.fromEntries(entries);
}
function applyMixins(baseClass, extendedClasses) {
  for (const extendedClass of extendedClasses) {
    for (const name of Object.getOwnPropertyNames(extendedClass.prototype)) {
      if (name === "constructor") continue;
      Object.defineProperty(
        baseClass.prototype,
        name,
        Object.getOwnPropertyDescriptor(extendedClass.prototype, name) || /* @__PURE__ */ Object.create(null)
      );
    }
  }
}
function getTableColumns(table) {
  return table[Table.Symbol.Columns];
}
function getTableLikeName(table) {
  return is(table, Subquery) ? table._.alias : is(table, View) ? table[ViewBaseConfig].name : is(table, SQL) ? void 0 : table[Table.Symbol.IsAlias] ? table[Table.Symbol.Name] : table[Table.Symbol.BaseName];
}
function getColumnNameAndConfig(a, b) {
  return {
    name: typeof a === "string" && a.length > 0 ? a : "",
    config: typeof a === "object" ? a : b
  };
}
function isConfig(data) {
  if (typeof data !== "object" || data === null) return false;
  if (data.constructor.name !== "Object") return false;
  if ("logger" in data) {
    const type = typeof data["logger"];
    if (type !== "boolean" && (type !== "object" || typeof data["logger"]["logQuery"] !== "function") && type !== "undefined") return false;
    return true;
  }
  if ("schema" in data) {
    const type = typeof data["schema"];
    if (type !== "object" && type !== "undefined") return false;
    return true;
  }
  if ("casing" in data) {
    const type = typeof data["casing"];
    if (type !== "string" && type !== "undefined") return false;
    return true;
  }
  if ("mode" in data) {
    if (data["mode"] !== "default" || data["mode"] !== "planetscale" || data["mode"] !== void 0) return false;
    return true;
  }
  if ("connection" in data) {
    const type = typeof data["connection"];
    if (type !== "string" && type !== "object" && type !== "undefined") return false;
    return true;
  }
  if ("client" in data) {
    const type = typeof data["client"];
    if (type !== "object" && type !== "function" && type !== "undefined") return false;
    return true;
  }
  if (Object.keys(data).length === 0) return true;
  return false;
}
var textDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder();

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/int.common.js
var _a36, _b14;
var PgIntColumnBaseBuilder = class extends (_b14 = PgColumnBuilder, _a36 = entityKind, _b14) {
  generatedAlwaysAsIdentity(sequence) {
    if (sequence) {
      const { name, ...options } = sequence;
      this.config.generatedIdentity = {
        type: "always",
        sequenceName: name,
        sequenceOptions: options
      };
    } else {
      this.config.generatedIdentity = {
        type: "always"
      };
    }
    this.config.hasDefault = true;
    this.config.notNull = true;
    return this;
  }
  generatedByDefaultAsIdentity(sequence) {
    if (sequence) {
      const { name, ...options } = sequence;
      this.config.generatedIdentity = {
        type: "byDefault",
        sequenceName: name,
        sequenceOptions: options
      };
    } else {
      this.config.generatedIdentity = {
        type: "byDefault"
      };
    }
    this.config.hasDefault = true;
    this.config.notNull = true;
    return this;
  }
};
__publicField(PgIntColumnBaseBuilder, _a36, "PgIntColumnBaseBuilder");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/bigint.js
var _a37, _b15;
var PgBigInt53Builder = class extends (_b15 = PgIntColumnBaseBuilder, _a37 = entityKind, _b15) {
  constructor(name) {
    super(name, "number", "PgBigInt53");
  }
  /** @internal */
  build(table) {
    return new PgBigInt53(table, this.config);
  }
};
__publicField(PgBigInt53Builder, _a37, "PgBigInt53Builder");
var _a38, _b16;
var PgBigInt53 = class extends (_b16 = PgColumn, _a38 = entityKind, _b16) {
  getSQLType() {
    return "bigint";
  }
  mapFromDriverValue(value) {
    if (typeof value === "number") {
      return value;
    }
    return Number(value);
  }
};
__publicField(PgBigInt53, _a38, "PgBigInt53");
var _a39, _b17;
var PgBigInt64Builder = class extends (_b17 = PgIntColumnBaseBuilder, _a39 = entityKind, _b17) {
  constructor(name) {
    super(name, "bigint", "PgBigInt64");
  }
  /** @internal */
  build(table) {
    return new PgBigInt64(
      table,
      this.config
    );
  }
};
__publicField(PgBigInt64Builder, _a39, "PgBigInt64Builder");
var _a40, _b18;
var PgBigInt64 = class extends (_b18 = PgColumn, _a40 = entityKind, _b18) {
  getSQLType() {
    return "bigint";
  }
  // eslint-disable-next-line unicorn/prefer-native-coercion-functions
  mapFromDriverValue(value) {
    return BigInt(value);
  }
};
__publicField(PgBigInt64, _a40, "PgBigInt64");
function bigint(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "number") {
    return new PgBigInt53Builder(name);
  }
  return new PgBigInt64Builder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/bigserial.js
var _a41, _b19;
var PgBigSerial53Builder = class extends (_b19 = PgColumnBuilder, _a41 = entityKind, _b19) {
  constructor(name) {
    super(name, "number", "PgBigSerial53");
    this.config.hasDefault = true;
    this.config.notNull = true;
  }
  /** @internal */
  build(table) {
    return new PgBigSerial53(
      table,
      this.config
    );
  }
};
__publicField(PgBigSerial53Builder, _a41, "PgBigSerial53Builder");
var _a42, _b20;
var PgBigSerial53 = class extends (_b20 = PgColumn, _a42 = entityKind, _b20) {
  getSQLType() {
    return "bigserial";
  }
  mapFromDriverValue(value) {
    if (typeof value === "number") {
      return value;
    }
    return Number(value);
  }
};
__publicField(PgBigSerial53, _a42, "PgBigSerial53");
var _a43, _b21;
var PgBigSerial64Builder = class extends (_b21 = PgColumnBuilder, _a43 = entityKind, _b21) {
  constructor(name) {
    super(name, "bigint", "PgBigSerial64");
    this.config.hasDefault = true;
  }
  /** @internal */
  build(table) {
    return new PgBigSerial64(
      table,
      this.config
    );
  }
};
__publicField(PgBigSerial64Builder, _a43, "PgBigSerial64Builder");
var _a44, _b22;
var PgBigSerial64 = class extends (_b22 = PgColumn, _a44 = entityKind, _b22) {
  getSQLType() {
    return "bigserial";
  }
  // eslint-disable-next-line unicorn/prefer-native-coercion-functions
  mapFromDriverValue(value) {
    return BigInt(value);
  }
};
__publicField(PgBigSerial64, _a44, "PgBigSerial64");
function bigserial(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "number") {
    return new PgBigSerial53Builder(name);
  }
  return new PgBigSerial64Builder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/boolean.js
var _a45, _b23;
var PgBooleanBuilder = class extends (_b23 = PgColumnBuilder, _a45 = entityKind, _b23) {
  constructor(name) {
    super(name, "boolean", "PgBoolean");
  }
  /** @internal */
  build(table) {
    return new PgBoolean(table, this.config);
  }
};
__publicField(PgBooleanBuilder, _a45, "PgBooleanBuilder");
var _a46, _b24;
var PgBoolean = class extends (_b24 = PgColumn, _a46 = entityKind, _b24) {
  getSQLType() {
    return "boolean";
  }
};
__publicField(PgBoolean, _a46, "PgBoolean");
function boolean(name) {
  return new PgBooleanBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/char.js
var _a47, _b25;
var PgCharBuilder = class extends (_b25 = PgColumnBuilder, _a47 = entityKind, _b25) {
  constructor(name, config) {
    super(name, "string", "PgChar");
    this.config.length = config.length;
    this.config.enumValues = config.enum;
  }
  /** @internal */
  build(table) {
    return new PgChar(
      table,
      this.config
    );
  }
};
__publicField(PgCharBuilder, _a47, "PgCharBuilder");
var _a48, _b26;
var PgChar = class extends (_b26 = PgColumn, _a48 = entityKind, _b26) {
  constructor() {
    super(...arguments);
    __publicField(this, "length", this.config.length);
    __publicField(this, "enumValues", this.config.enumValues);
  }
  getSQLType() {
    return this.length === void 0 ? `char` : `char(${this.length})`;
  }
};
__publicField(PgChar, _a48, "PgChar");
function char(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgCharBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/cidr.js
var _a49, _b27;
var PgCidrBuilder = class extends (_b27 = PgColumnBuilder, _a49 = entityKind, _b27) {
  constructor(name) {
    super(name, "string", "PgCidr");
  }
  /** @internal */
  build(table) {
    return new PgCidr(table, this.config);
  }
};
__publicField(PgCidrBuilder, _a49, "PgCidrBuilder");
var _a50, _b28;
var PgCidr = class extends (_b28 = PgColumn, _a50 = entityKind, _b28) {
  getSQLType() {
    return "cidr";
  }
};
__publicField(PgCidr, _a50, "PgCidr");
function cidr(name) {
  return new PgCidrBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/custom.js
var _a51, _b29;
var PgCustomColumnBuilder = class extends (_b29 = PgColumnBuilder, _a51 = entityKind, _b29) {
  constructor(name, fieldConfig, customTypeParams) {
    super(name, "custom", "PgCustomColumn");
    this.config.fieldConfig = fieldConfig;
    this.config.customTypeParams = customTypeParams;
  }
  /** @internal */
  build(table) {
    return new PgCustomColumn(
      table,
      this.config
    );
  }
};
__publicField(PgCustomColumnBuilder, _a51, "PgCustomColumnBuilder");
var _a52, _b30;
var PgCustomColumn = class extends (_b30 = PgColumn, _a52 = entityKind, _b30) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "sqlName");
    __publicField(this, "mapTo");
    __publicField(this, "mapFrom");
    this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
    this.mapTo = config.customTypeParams.toDriver;
    this.mapFrom = config.customTypeParams.fromDriver;
  }
  getSQLType() {
    return this.sqlName;
  }
  mapFromDriverValue(value) {
    return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
  }
  mapToDriverValue(value) {
    return typeof this.mapTo === "function" ? this.mapTo(value) : value;
  }
};
__publicField(PgCustomColumn, _a52, "PgCustomColumn");
function customType(customTypeParams) {
  return (a, b) => {
    const { name, config } = getColumnNameAndConfig(a, b);
    return new PgCustomColumnBuilder(name, config, customTypeParams);
  };
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/date.common.js
var _a53, _b31;
var PgDateColumnBaseBuilder = class extends (_b31 = PgColumnBuilder, _a53 = entityKind, _b31) {
  defaultNow() {
    return this.default(sql`now()`);
  }
};
__publicField(PgDateColumnBaseBuilder, _a53, "PgDateColumnBaseBuilder");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/date.js
var _a54, _b32;
var PgDateBuilder = class extends (_b32 = PgDateColumnBaseBuilder, _a54 = entityKind, _b32) {
  constructor(name) {
    super(name, "date", "PgDate");
  }
  /** @internal */
  build(table) {
    return new PgDate(table, this.config);
  }
};
__publicField(PgDateBuilder, _a54, "PgDateBuilder");
var _a55, _b33;
var PgDate = class extends (_b33 = PgColumn, _a55 = entityKind, _b33) {
  getSQLType() {
    return "date";
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") return new Date(value);
    return value;
  }
  mapToDriverValue(value) {
    return value.toISOString();
  }
};
__publicField(PgDate, _a55, "PgDate");
var _a56, _b34;
var PgDateStringBuilder = class extends (_b34 = PgDateColumnBaseBuilder, _a56 = entityKind, _b34) {
  constructor(name) {
    super(name, "string", "PgDateString");
  }
  /** @internal */
  build(table) {
    return new PgDateString(
      table,
      this.config
    );
  }
};
__publicField(PgDateStringBuilder, _a56, "PgDateStringBuilder");
var _a57, _b35;
var PgDateString = class extends (_b35 = PgColumn, _a57 = entityKind, _b35) {
  getSQLType() {
    return "date";
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") return value;
    return value.toISOString().slice(0, -14);
  }
};
__publicField(PgDateString, _a57, "PgDateString");
function date(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "date") {
    return new PgDateBuilder(name);
  }
  return new PgDateStringBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/double-precision.js
var _a58, _b36;
var PgDoublePrecisionBuilder = class extends (_b36 = PgColumnBuilder, _a58 = entityKind, _b36) {
  constructor(name) {
    super(name, "number", "PgDoublePrecision");
  }
  /** @internal */
  build(table) {
    return new PgDoublePrecision(
      table,
      this.config
    );
  }
};
__publicField(PgDoublePrecisionBuilder, _a58, "PgDoublePrecisionBuilder");
var _a59, _b37;
var PgDoublePrecision = class extends (_b37 = PgColumn, _a59 = entityKind, _b37) {
  getSQLType() {
    return "double precision";
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      return Number.parseFloat(value);
    }
    return value;
  }
};
__publicField(PgDoublePrecision, _a59, "PgDoublePrecision");
function doublePrecision(name) {
  return new PgDoublePrecisionBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/inet.js
var _a60, _b38;
var PgInetBuilder = class extends (_b38 = PgColumnBuilder, _a60 = entityKind, _b38) {
  constructor(name) {
    super(name, "string", "PgInet");
  }
  /** @internal */
  build(table) {
    return new PgInet(table, this.config);
  }
};
__publicField(PgInetBuilder, _a60, "PgInetBuilder");
var _a61, _b39;
var PgInet = class extends (_b39 = PgColumn, _a61 = entityKind, _b39) {
  getSQLType() {
    return "inet";
  }
};
__publicField(PgInet, _a61, "PgInet");
function inet(name) {
  return new PgInetBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/integer.js
var _a62, _b40;
var PgIntegerBuilder = class extends (_b40 = PgIntColumnBaseBuilder, _a62 = entityKind, _b40) {
  constructor(name) {
    super(name, "number", "PgInteger");
  }
  /** @internal */
  build(table) {
    return new PgInteger(table, this.config);
  }
};
__publicField(PgIntegerBuilder, _a62, "PgIntegerBuilder");
var _a63, _b41;
var PgInteger = class extends (_b41 = PgColumn, _a63 = entityKind, _b41) {
  getSQLType() {
    return "integer";
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      return Number.parseInt(value);
    }
    return value;
  }
};
__publicField(PgInteger, _a63, "PgInteger");
function integer(name) {
  return new PgIntegerBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/interval.js
var _a64, _b42;
var PgIntervalBuilder = class extends (_b42 = PgColumnBuilder, _a64 = entityKind, _b42) {
  constructor(name, intervalConfig) {
    super(name, "string", "PgInterval");
    this.config.intervalConfig = intervalConfig;
  }
  /** @internal */
  build(table) {
    return new PgInterval(table, this.config);
  }
};
__publicField(PgIntervalBuilder, _a64, "PgIntervalBuilder");
var _a65, _b43;
var PgInterval = class extends (_b43 = PgColumn, _a65 = entityKind, _b43) {
  constructor() {
    super(...arguments);
    __publicField(this, "fields", this.config.intervalConfig.fields);
    __publicField(this, "precision", this.config.intervalConfig.precision);
  }
  getSQLType() {
    const fields = this.fields ? ` ${this.fields}` : "";
    const precision = this.precision ? `(${this.precision})` : "";
    return `interval${fields}${precision}`;
  }
};
__publicField(PgInterval, _a65, "PgInterval");
function interval(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgIntervalBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/json.js
var _a66, _b44;
var PgJsonBuilder = class extends (_b44 = PgColumnBuilder, _a66 = entityKind, _b44) {
  constructor(name) {
    super(name, "json", "PgJson");
  }
  /** @internal */
  build(table) {
    return new PgJson(table, this.config);
  }
};
__publicField(PgJsonBuilder, _a66, "PgJsonBuilder");
var _a67, _b45;
var PgJson = class extends (_b45 = PgColumn, _a67 = entityKind, _b45) {
  constructor(table, config) {
    super(table, config);
  }
  getSQLType() {
    return "json";
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }
};
__publicField(PgJson, _a67, "PgJson");
function json(name) {
  return new PgJsonBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/jsonb.js
var _a68, _b46;
var PgJsonbBuilder = class extends (_b46 = PgColumnBuilder, _a68 = entityKind, _b46) {
  constructor(name) {
    super(name, "json", "PgJsonb");
  }
  /** @internal */
  build(table) {
    return new PgJsonb(table, this.config);
  }
};
__publicField(PgJsonbBuilder, _a68, "PgJsonbBuilder");
var _a69, _b47;
var PgJsonb = class extends (_b47 = PgColumn, _a69 = entityKind, _b47) {
  constructor(table, config) {
    super(table, config);
  }
  getSQLType() {
    return "jsonb";
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }
};
__publicField(PgJsonb, _a69, "PgJsonb");
function jsonb(name) {
  return new PgJsonbBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/line.js
var _a70, _b48;
var PgLineBuilder = class extends (_b48 = PgColumnBuilder, _a70 = entityKind, _b48) {
  constructor(name) {
    super(name, "array", "PgLine");
  }
  /** @internal */
  build(table) {
    return new PgLineTuple(
      table,
      this.config
    );
  }
};
__publicField(PgLineBuilder, _a70, "PgLineBuilder");
var _a71, _b49;
var PgLineTuple = class extends (_b49 = PgColumn, _a71 = entityKind, _b49) {
  getSQLType() {
    return "line";
  }
  mapFromDriverValue(value) {
    const [a, b, c] = value.slice(1, -1).split(",");
    return [Number.parseFloat(a), Number.parseFloat(b), Number.parseFloat(c)];
  }
  mapToDriverValue(value) {
    return `{${value[0]},${value[1]},${value[2]}}`;
  }
};
__publicField(PgLineTuple, _a71, "PgLine");
var _a72, _b50;
var PgLineABCBuilder = class extends (_b50 = PgColumnBuilder, _a72 = entityKind, _b50) {
  constructor(name) {
    super(name, "json", "PgLineABC");
  }
  /** @internal */
  build(table) {
    return new PgLineABC(
      table,
      this.config
    );
  }
};
__publicField(PgLineABCBuilder, _a72, "PgLineABCBuilder");
var _a73, _b51;
var PgLineABC = class extends (_b51 = PgColumn, _a73 = entityKind, _b51) {
  getSQLType() {
    return "line";
  }
  mapFromDriverValue(value) {
    const [a, b, c] = value.slice(1, -1).split(",");
    return { a: Number.parseFloat(a), b: Number.parseFloat(b), c: Number.parseFloat(c) };
  }
  mapToDriverValue(value) {
    return `{${value.a},${value.b},${value.c}}`;
  }
};
__publicField(PgLineABC, _a73, "PgLineABC");
function line(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (!config?.mode || config.mode === "tuple") {
    return new PgLineBuilder(name);
  }
  return new PgLineABCBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/macaddr.js
var _a74, _b52;
var PgMacaddrBuilder = class extends (_b52 = PgColumnBuilder, _a74 = entityKind, _b52) {
  constructor(name) {
    super(name, "string", "PgMacaddr");
  }
  /** @internal */
  build(table) {
    return new PgMacaddr(table, this.config);
  }
};
__publicField(PgMacaddrBuilder, _a74, "PgMacaddrBuilder");
var _a75, _b53;
var PgMacaddr = class extends (_b53 = PgColumn, _a75 = entityKind, _b53) {
  getSQLType() {
    return "macaddr";
  }
};
__publicField(PgMacaddr, _a75, "PgMacaddr");
function macaddr(name) {
  return new PgMacaddrBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/macaddr8.js
var _a76, _b54;
var PgMacaddr8Builder = class extends (_b54 = PgColumnBuilder, _a76 = entityKind, _b54) {
  constructor(name) {
    super(name, "string", "PgMacaddr8");
  }
  /** @internal */
  build(table) {
    return new PgMacaddr8(table, this.config);
  }
};
__publicField(PgMacaddr8Builder, _a76, "PgMacaddr8Builder");
var _a77, _b55;
var PgMacaddr8 = class extends (_b55 = PgColumn, _a77 = entityKind, _b55) {
  getSQLType() {
    return "macaddr8";
  }
};
__publicField(PgMacaddr8, _a77, "PgMacaddr8");
function macaddr8(name) {
  return new PgMacaddr8Builder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/numeric.js
var _a78, _b56;
var PgNumericBuilder = class extends (_b56 = PgColumnBuilder, _a78 = entityKind, _b56) {
  constructor(name, precision, scale) {
    super(name, "string", "PgNumeric");
    this.config.precision = precision;
    this.config.scale = scale;
  }
  /** @internal */
  build(table) {
    return new PgNumeric(table, this.config);
  }
};
__publicField(PgNumericBuilder, _a78, "PgNumericBuilder");
var _a79, _b57;
var PgNumeric = class extends (_b57 = PgColumn, _a79 = entityKind, _b57) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "precision");
    __publicField(this, "scale");
    this.precision = config.precision;
    this.scale = config.scale;
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") return value;
    return String(value);
  }
  getSQLType() {
    if (this.precision !== void 0 && this.scale !== void 0) {
      return `numeric(${this.precision}, ${this.scale})`;
    } else if (this.precision === void 0) {
      return "numeric";
    } else {
      return `numeric(${this.precision})`;
    }
  }
};
__publicField(PgNumeric, _a79, "PgNumeric");
var _a80, _b58;
var PgNumericNumberBuilder = class extends (_b58 = PgColumnBuilder, _a80 = entityKind, _b58) {
  constructor(name, precision, scale) {
    super(name, "number", "PgNumericNumber");
    this.config.precision = precision;
    this.config.scale = scale;
  }
  /** @internal */
  build(table) {
    return new PgNumericNumber(
      table,
      this.config
    );
  }
};
__publicField(PgNumericNumberBuilder, _a80, "PgNumericNumberBuilder");
var _a81, _b59;
var PgNumericNumber = class extends (_b59 = PgColumn, _a81 = entityKind, _b59) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "precision");
    __publicField(this, "scale");
    __publicField(this, "mapToDriverValue", String);
    this.precision = config.precision;
    this.scale = config.scale;
  }
  mapFromDriverValue(value) {
    if (typeof value === "number") return value;
    return Number(value);
  }
  getSQLType() {
    if (this.precision !== void 0 && this.scale !== void 0) {
      return `numeric(${this.precision}, ${this.scale})`;
    } else if (this.precision === void 0) {
      return "numeric";
    } else {
      return `numeric(${this.precision})`;
    }
  }
};
__publicField(PgNumericNumber, _a81, "PgNumericNumber");
var _a82, _b60;
var PgNumericBigIntBuilder = class extends (_b60 = PgColumnBuilder, _a82 = entityKind, _b60) {
  constructor(name, precision, scale) {
    super(name, "bigint", "PgNumericBigInt");
    this.config.precision = precision;
    this.config.scale = scale;
  }
  /** @internal */
  build(table) {
    return new PgNumericBigInt(
      table,
      this.config
    );
  }
};
__publicField(PgNumericBigIntBuilder, _a82, "PgNumericBigIntBuilder");
var _a83, _b61;
var PgNumericBigInt = class extends (_b61 = PgColumn, _a83 = entityKind, _b61) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "precision");
    __publicField(this, "scale");
    __publicField(this, "mapFromDriverValue", BigInt);
    __publicField(this, "mapToDriverValue", String);
    this.precision = config.precision;
    this.scale = config.scale;
  }
  getSQLType() {
    if (this.precision !== void 0 && this.scale !== void 0) {
      return `numeric(${this.precision}, ${this.scale})`;
    } else if (this.precision === void 0) {
      return "numeric";
    } else {
      return `numeric(${this.precision})`;
    }
  }
};
__publicField(PgNumericBigInt, _a83, "PgNumericBigInt");
function numeric(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  const mode = config?.mode;
  return mode === "number" ? new PgNumericNumberBuilder(name, config?.precision, config?.scale) : mode === "bigint" ? new PgNumericBigIntBuilder(name, config?.precision, config?.scale) : new PgNumericBuilder(name, config?.precision, config?.scale);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/point.js
var _a84, _b62;
var PgPointTupleBuilder = class extends (_b62 = PgColumnBuilder, _a84 = entityKind, _b62) {
  constructor(name) {
    super(name, "array", "PgPointTuple");
  }
  /** @internal */
  build(table) {
    return new PgPointTuple(
      table,
      this.config
    );
  }
};
__publicField(PgPointTupleBuilder, _a84, "PgPointTupleBuilder");
var _a85, _b63;
var PgPointTuple = class extends (_b63 = PgColumn, _a85 = entityKind, _b63) {
  getSQLType() {
    return "point";
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      const [x, y] = value.slice(1, -1).split(",");
      return [Number.parseFloat(x), Number.parseFloat(y)];
    }
    return [value.x, value.y];
  }
  mapToDriverValue(value) {
    return `(${value[0]},${value[1]})`;
  }
};
__publicField(PgPointTuple, _a85, "PgPointTuple");
var _a86, _b64;
var PgPointObjectBuilder = class extends (_b64 = PgColumnBuilder, _a86 = entityKind, _b64) {
  constructor(name) {
    super(name, "json", "PgPointObject");
  }
  /** @internal */
  build(table) {
    return new PgPointObject(
      table,
      this.config
    );
  }
};
__publicField(PgPointObjectBuilder, _a86, "PgPointObjectBuilder");
var _a87, _b65;
var PgPointObject = class extends (_b65 = PgColumn, _a87 = entityKind, _b65) {
  getSQLType() {
    return "point";
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") {
      const [x, y] = value.slice(1, -1).split(",");
      return { x: Number.parseFloat(x), y: Number.parseFloat(y) };
    }
    return value;
  }
  mapToDriverValue(value) {
    return `(${value.x},${value.y})`;
  }
};
__publicField(PgPointObject, _a87, "PgPointObject");
function point(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (!config?.mode || config.mode === "tuple") {
    return new PgPointTupleBuilder(name);
  }
  return new PgPointObjectBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/postgis_extension/utils.js
function hexToBytes(hex) {
  const bytes = [];
  for (let c = 0; c < hex.length; c += 2) {
    bytes.push(Number.parseInt(hex.slice(c, c + 2), 16));
  }
  return new Uint8Array(bytes);
}
function bytesToFloat64(bytes, offset) {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  for (let i = 0; i < 8; i++) {
    view.setUint8(i, bytes[offset + i]);
  }
  return view.getFloat64(0, true);
}
function parseEWKB(hex) {
  const bytes = hexToBytes(hex);
  let offset = 0;
  const byteOrder = bytes[offset];
  offset += 1;
  const view = new DataView(bytes.buffer);
  const geomType = view.getUint32(offset, byteOrder === 1);
  offset += 4;
  let _srid;
  if (geomType & 536870912) {
    _srid = view.getUint32(offset, byteOrder === 1);
    offset += 4;
  }
  if ((geomType & 65535) === 1) {
    const x = bytesToFloat64(bytes, offset);
    offset += 8;
    const y = bytesToFloat64(bytes, offset);
    offset += 8;
    return [x, y];
  }
  throw new Error("Unsupported geometry type");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/postgis_extension/geometry.js
var _a88, _b66;
var PgGeometryBuilder = class extends (_b66 = PgColumnBuilder, _a88 = entityKind, _b66) {
  constructor(name) {
    super(name, "array", "PgGeometry");
  }
  /** @internal */
  build(table) {
    return new PgGeometry(
      table,
      this.config
    );
  }
};
__publicField(PgGeometryBuilder, _a88, "PgGeometryBuilder");
var _a89, _b67;
var PgGeometry = class extends (_b67 = PgColumn, _a89 = entityKind, _b67) {
  getSQLType() {
    return "geometry(point)";
  }
  mapFromDriverValue(value) {
    return parseEWKB(value);
  }
  mapToDriverValue(value) {
    return `point(${value[0]} ${value[1]})`;
  }
};
__publicField(PgGeometry, _a89, "PgGeometry");
var _a90, _b68;
var PgGeometryObjectBuilder = class extends (_b68 = PgColumnBuilder, _a90 = entityKind, _b68) {
  constructor(name) {
    super(name, "json", "PgGeometryObject");
  }
  /** @internal */
  build(table) {
    return new PgGeometryObject(
      table,
      this.config
    );
  }
};
__publicField(PgGeometryObjectBuilder, _a90, "PgGeometryObjectBuilder");
var _a91, _b69;
var PgGeometryObject = class extends (_b69 = PgColumn, _a91 = entityKind, _b69) {
  getSQLType() {
    return "geometry(point)";
  }
  mapFromDriverValue(value) {
    const parsed = parseEWKB(value);
    return { x: parsed[0], y: parsed[1] };
  }
  mapToDriverValue(value) {
    return `point(${value.x} ${value.y})`;
  }
};
__publicField(PgGeometryObject, _a91, "PgGeometryObject");
function geometry(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (!config?.mode || config.mode === "tuple") {
    return new PgGeometryBuilder(name);
  }
  return new PgGeometryObjectBuilder(name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/real.js
var _a92, _b70;
var PgRealBuilder = class extends (_b70 = PgColumnBuilder, _a92 = entityKind, _b70) {
  constructor(name, length) {
    super(name, "number", "PgReal");
    this.config.length = length;
  }
  /** @internal */
  build(table) {
    return new PgReal(table, this.config);
  }
};
__publicField(PgRealBuilder, _a92, "PgRealBuilder");
var _a93, _b71;
var PgReal = class extends (_b71 = PgColumn, _a93 = entityKind, _b71) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "mapFromDriverValue", (value) => {
      if (typeof value === "string") {
        return Number.parseFloat(value);
      }
      return value;
    });
  }
  getSQLType() {
    return "real";
  }
};
__publicField(PgReal, _a93, "PgReal");
function real(name) {
  return new PgRealBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/serial.js
var _a94, _b72;
var PgSerialBuilder = class extends (_b72 = PgColumnBuilder, _a94 = entityKind, _b72) {
  constructor(name) {
    super(name, "number", "PgSerial");
    this.config.hasDefault = true;
    this.config.notNull = true;
  }
  /** @internal */
  build(table) {
    return new PgSerial(table, this.config);
  }
};
__publicField(PgSerialBuilder, _a94, "PgSerialBuilder");
var _a95, _b73;
var PgSerial = class extends (_b73 = PgColumn, _a95 = entityKind, _b73) {
  getSQLType() {
    return "serial";
  }
};
__publicField(PgSerial, _a95, "PgSerial");
function serial(name) {
  return new PgSerialBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/smallint.js
var _a96, _b74;
var PgSmallIntBuilder = class extends (_b74 = PgIntColumnBaseBuilder, _a96 = entityKind, _b74) {
  constructor(name) {
    super(name, "number", "PgSmallInt");
  }
  /** @internal */
  build(table) {
    return new PgSmallInt(table, this.config);
  }
};
__publicField(PgSmallIntBuilder, _a96, "PgSmallIntBuilder");
var _a97, _b75;
var PgSmallInt = class extends (_b75 = PgColumn, _a97 = entityKind, _b75) {
  constructor() {
    super(...arguments);
    __publicField(this, "mapFromDriverValue", (value) => {
      if (typeof value === "string") {
        return Number(value);
      }
      return value;
    });
  }
  getSQLType() {
    return "smallint";
  }
};
__publicField(PgSmallInt, _a97, "PgSmallInt");
function smallint(name) {
  return new PgSmallIntBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/smallserial.js
var _a98, _b76;
var PgSmallSerialBuilder = class extends (_b76 = PgColumnBuilder, _a98 = entityKind, _b76) {
  constructor(name) {
    super(name, "number", "PgSmallSerial");
    this.config.hasDefault = true;
    this.config.notNull = true;
  }
  /** @internal */
  build(table) {
    return new PgSmallSerial(
      table,
      this.config
    );
  }
};
__publicField(PgSmallSerialBuilder, _a98, "PgSmallSerialBuilder");
var _a99, _b77;
var PgSmallSerial = class extends (_b77 = PgColumn, _a99 = entityKind, _b77) {
  getSQLType() {
    return "smallserial";
  }
};
__publicField(PgSmallSerial, _a99, "PgSmallSerial");
function smallserial(name) {
  return new PgSmallSerialBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/text.js
var _a100, _b78;
var PgTextBuilder = class extends (_b78 = PgColumnBuilder, _a100 = entityKind, _b78) {
  constructor(name, config) {
    super(name, "string", "PgText");
    this.config.enumValues = config.enum;
  }
  /** @internal */
  build(table) {
    return new PgText(table, this.config);
  }
};
__publicField(PgTextBuilder, _a100, "PgTextBuilder");
var _a101, _b79;
var PgText = class extends (_b79 = PgColumn, _a101 = entityKind, _b79) {
  constructor() {
    super(...arguments);
    __publicField(this, "enumValues", this.config.enumValues);
  }
  getSQLType() {
    return "text";
  }
};
__publicField(PgText, _a101, "PgText");
function text(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgTextBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/time.js
var _a102, _b80;
var PgTimeBuilder = class extends (_b80 = PgDateColumnBaseBuilder, _a102 = entityKind, _b80) {
  constructor(name, withTimezone, precision) {
    super(name, "string", "PgTime");
    this.withTimezone = withTimezone;
    this.precision = precision;
    this.config.withTimezone = withTimezone;
    this.config.precision = precision;
  }
  /** @internal */
  build(table) {
    return new PgTime(table, this.config);
  }
};
__publicField(PgTimeBuilder, _a102, "PgTimeBuilder");
var _a103, _b81;
var PgTime = class extends (_b81 = PgColumn, _a103 = entityKind, _b81) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "withTimezone");
    __publicField(this, "precision");
    this.withTimezone = config.withTimezone;
    this.precision = config.precision;
  }
  getSQLType() {
    const precision = this.precision === void 0 ? "" : `(${this.precision})`;
    return `time${precision}${this.withTimezone ? " with time zone" : ""}`;
  }
};
__publicField(PgTime, _a103, "PgTime");
function time(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgTimeBuilder(name, config.withTimezone ?? false, config.precision);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/timestamp.js
var _a104, _b82;
var PgTimestampBuilder = class extends (_b82 = PgDateColumnBaseBuilder, _a104 = entityKind, _b82) {
  constructor(name, withTimezone, precision) {
    super(name, "date", "PgTimestamp");
    this.config.withTimezone = withTimezone;
    this.config.precision = precision;
  }
  /** @internal */
  build(table) {
    return new PgTimestamp(table, this.config);
  }
};
__publicField(PgTimestampBuilder, _a104, "PgTimestampBuilder");
var _a105, _b83;
var PgTimestamp = class extends (_b83 = PgColumn, _a105 = entityKind, _b83) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "withTimezone");
    __publicField(this, "precision");
    __publicField(this, "mapToDriverValue", (value) => {
      return value.toISOString();
    });
    this.withTimezone = config.withTimezone;
    this.precision = config.precision;
  }
  getSQLType() {
    const precision = this.precision === void 0 ? "" : ` (${this.precision})`;
    return `timestamp${precision}${this.withTimezone ? " with time zone" : ""}`;
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") return new Date(this.withTimezone ? value : value + "+0000");
    return value;
  }
};
__publicField(PgTimestamp, _a105, "PgTimestamp");
var _a106, _b84;
var PgTimestampStringBuilder = class extends (_b84 = PgDateColumnBaseBuilder, _a106 = entityKind, _b84) {
  constructor(name, withTimezone, precision) {
    super(name, "string", "PgTimestampString");
    this.config.withTimezone = withTimezone;
    this.config.precision = precision;
  }
  /** @internal */
  build(table) {
    return new PgTimestampString(
      table,
      this.config
    );
  }
};
__publicField(PgTimestampStringBuilder, _a106, "PgTimestampStringBuilder");
var _a107, _b85;
var PgTimestampString = class extends (_b85 = PgColumn, _a107 = entityKind, _b85) {
  constructor(table, config) {
    super(table, config);
    __publicField(this, "withTimezone");
    __publicField(this, "precision");
    this.withTimezone = config.withTimezone;
    this.precision = config.precision;
  }
  getSQLType() {
    const precision = this.precision === void 0 ? "" : `(${this.precision})`;
    return `timestamp${precision}${this.withTimezone ? " with time zone" : ""}`;
  }
  mapFromDriverValue(value) {
    if (typeof value === "string") return value;
    const shortened = value.toISOString().slice(0, -1).replace("T", " ");
    if (this.withTimezone) {
      const offset = value.getTimezoneOffset();
      const sign = offset <= 0 ? "+" : "-";
      return `${shortened}${sign}${Math.floor(Math.abs(offset) / 60).toString().padStart(2, "0")}`;
    }
    return shortened;
  }
};
__publicField(PgTimestampString, _a107, "PgTimestampString");
function timestamp(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "string") {
    return new PgTimestampStringBuilder(name, config.withTimezone ?? false, config.precision);
  }
  return new PgTimestampBuilder(name, config?.withTimezone ?? false, config?.precision);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/uuid.js
var _a108, _b86;
var PgUUIDBuilder = class extends (_b86 = PgColumnBuilder, _a108 = entityKind, _b86) {
  constructor(name) {
    super(name, "string", "PgUUID");
  }
  /**
   * Adds `default gen_random_uuid()` to the column definition.
   */
  defaultRandom() {
    return this.default(sql`gen_random_uuid()`);
  }
  /** @internal */
  build(table) {
    return new PgUUID(table, this.config);
  }
};
__publicField(PgUUIDBuilder, _a108, "PgUUIDBuilder");
var _a109, _b87;
var PgUUID = class extends (_b87 = PgColumn, _a109 = entityKind, _b87) {
  getSQLType() {
    return "uuid";
  }
};
__publicField(PgUUID, _a109, "PgUUID");
function uuid(name) {
  return new PgUUIDBuilder(name ?? "");
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/varchar.js
var _a110, _b88;
var PgVarcharBuilder = class extends (_b88 = PgColumnBuilder, _a110 = entityKind, _b88) {
  constructor(name, config) {
    super(name, "string", "PgVarchar");
    this.config.length = config.length;
    this.config.enumValues = config.enum;
  }
  /** @internal */
  build(table) {
    return new PgVarchar(
      table,
      this.config
    );
  }
};
__publicField(PgVarcharBuilder, _a110, "PgVarcharBuilder");
var _a111, _b89;
var PgVarchar = class extends (_b89 = PgColumn, _a111 = entityKind, _b89) {
  constructor() {
    super(...arguments);
    __publicField(this, "length", this.config.length);
    __publicField(this, "enumValues", this.config.enumValues);
  }
  getSQLType() {
    return this.length === void 0 ? `varchar` : `varchar(${this.length})`;
  }
};
__publicField(PgVarchar, _a111, "PgVarchar");
function varchar(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgVarcharBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/vector_extension/bit.js
var _a112, _b90;
var PgBinaryVectorBuilder = class extends (_b90 = PgColumnBuilder, _a112 = entityKind, _b90) {
  constructor(name, config) {
    super(name, "string", "PgBinaryVector");
    this.config.dimensions = config.dimensions;
  }
  /** @internal */
  build(table) {
    return new PgBinaryVector(
      table,
      this.config
    );
  }
};
__publicField(PgBinaryVectorBuilder, _a112, "PgBinaryVectorBuilder");
var _a113, _b91;
var PgBinaryVector = class extends (_b91 = PgColumn, _a113 = entityKind, _b91) {
  constructor() {
    super(...arguments);
    __publicField(this, "dimensions", this.config.dimensions);
  }
  getSQLType() {
    return `bit(${this.dimensions})`;
  }
};
__publicField(PgBinaryVector, _a113, "PgBinaryVector");
function bit(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgBinaryVectorBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/vector_extension/halfvec.js
var _a114, _b92;
var PgHalfVectorBuilder = class extends (_b92 = PgColumnBuilder, _a114 = entityKind, _b92) {
  constructor(name, config) {
    super(name, "array", "PgHalfVector");
    this.config.dimensions = config.dimensions;
  }
  /** @internal */
  build(table) {
    return new PgHalfVector(
      table,
      this.config
    );
  }
};
__publicField(PgHalfVectorBuilder, _a114, "PgHalfVectorBuilder");
var _a115, _b93;
var PgHalfVector = class extends (_b93 = PgColumn, _a115 = entityKind, _b93) {
  constructor() {
    super(...arguments);
    __publicField(this, "dimensions", this.config.dimensions);
  }
  getSQLType() {
    return `halfvec(${this.dimensions})`;
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
  mapFromDriverValue(value) {
    return value.slice(1, -1).split(",").map((v) => Number.parseFloat(v));
  }
};
__publicField(PgHalfVector, _a115, "PgHalfVector");
function halfvec(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgHalfVectorBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/vector_extension/sparsevec.js
var _a116, _b94;
var PgSparseVectorBuilder = class extends (_b94 = PgColumnBuilder, _a116 = entityKind, _b94) {
  constructor(name, config) {
    super(name, "string", "PgSparseVector");
    this.config.dimensions = config.dimensions;
  }
  /** @internal */
  build(table) {
    return new PgSparseVector(
      table,
      this.config
    );
  }
};
__publicField(PgSparseVectorBuilder, _a116, "PgSparseVectorBuilder");
var _a117, _b95;
var PgSparseVector = class extends (_b95 = PgColumn, _a117 = entityKind, _b95) {
  constructor() {
    super(...arguments);
    __publicField(this, "dimensions", this.config.dimensions);
  }
  getSQLType() {
    return `sparsevec(${this.dimensions})`;
  }
};
__publicField(PgSparseVector, _a117, "PgSparseVector");
function sparsevec(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgSparseVectorBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/vector_extension/vector.js
var _a118, _b96;
var PgVectorBuilder = class extends (_b96 = PgColumnBuilder, _a118 = entityKind, _b96) {
  constructor(name, config) {
    super(name, "array", "PgVector");
    this.config.dimensions = config.dimensions;
  }
  /** @internal */
  build(table) {
    return new PgVector(
      table,
      this.config
    );
  }
};
__publicField(PgVectorBuilder, _a118, "PgVectorBuilder");
var _a119, _b97;
var PgVector = class extends (_b97 = PgColumn, _a119 = entityKind, _b97) {
  constructor() {
    super(...arguments);
    __publicField(this, "dimensions", this.config.dimensions);
  }
  getSQLType() {
    return `vector(${this.dimensions})`;
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
  mapFromDriverValue(value) {
    return value.slice(1, -1).split(",").map((v) => Number.parseFloat(v));
  }
};
__publicField(PgVector, _a119, "PgVector");
function vector(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  return new PgVectorBuilder(name, config);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/columns/all.js
function getPgColumnBuilders() {
  return {
    bigint,
    bigserial,
    boolean,
    char,
    cidr,
    customType,
    date,
    doublePrecision,
    inet,
    integer,
    interval,
    json,
    jsonb,
    line,
    macaddr,
    macaddr8,
    numeric,
    point,
    geometry,
    real,
    serial,
    smallint,
    smallserial,
    text,
    time,
    timestamp,
    uuid,
    varchar,
    bit,
    halfvec,
    sparsevec,
    vector
  };
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/table.js
var InlineForeignKeys = /* @__PURE__ */ Symbol.for("drizzle:PgInlineForeignKeys");
var EnableRLS = /* @__PURE__ */ Symbol.for("drizzle:EnableRLS");
var _a120, _b98, _c3, _d2, _e2, _f2;
var PgTable = class extends (_f2 = Table, _e2 = entityKind, _d2 = InlineForeignKeys, _c3 = EnableRLS, _b98 = Table.Symbol.ExtraConfigBuilder, _a120 = Table.Symbol.ExtraConfigColumns, _f2) {
  constructor() {
    super(...arguments);
    /**@internal */
    __publicField(this, _d2, []);
    /** @internal */
    __publicField(this, _c3, false);
    /** @internal */
    __publicField(this, _b98);
    /** @internal */
    __publicField(this, _a120, {});
  }
};
__publicField(PgTable, _e2, "PgTable");
/** @internal */
__publicField(PgTable, "Symbol", Object.assign({}, Table.Symbol, {
  InlineForeignKeys,
  EnableRLS
}));
function pgTableWithSchema(name, columns, extraConfig, schema, baseName = name) {
  const rawTable = new PgTable(name, schema, baseName);
  const parsedColumns = typeof columns === "function" ? columns(getPgColumnBuilders()) : columns;
  const builtColumns = Object.fromEntries(
    Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
      const colBuilder = colBuilderBase;
      colBuilder.setName(name2);
      const column = colBuilder.build(rawTable);
      rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
      return [name2, column];
    })
  );
  const builtColumnsForExtraConfig = Object.fromEntries(
    Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
      const colBuilder = colBuilderBase;
      colBuilder.setName(name2);
      const column = colBuilder.buildExtraConfigColumn(rawTable);
      return [name2, column];
    })
  );
  const table = Object.assign(rawTable, builtColumns);
  table[Table.Symbol.Columns] = builtColumns;
  table[Table.Symbol.ExtraConfigColumns] = builtColumnsForExtraConfig;
  if (extraConfig) {
    table[PgTable.Symbol.ExtraConfigBuilder] = extraConfig;
  }
  return Object.assign(table, {
    enableRLS: () => {
      table[PgTable.Symbol.EnableRLS] = true;
      return table;
    }
  });
}
var pgTable = (name, columns, extraConfig) => {
  return pgTableWithSchema(name, columns, extraConfig, void 0);
};

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/indexes.js
var _a121;
_a121 = entityKind;
var IndexBuilderOn = class {
  constructor(unique, name) {
    this.unique = unique;
    this.name = name;
  }
  on(...columns) {
    return new IndexBuilder(
      columns.map((it) => {
        if (is(it, SQL)) {
          return it;
        }
        it = it;
        const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
        it.indexConfig = JSON.parse(JSON.stringify(it.defaultConfig));
        return clonedIndexedColumn;
      }),
      this.unique,
      false,
      this.name
    );
  }
  onOnly(...columns) {
    return new IndexBuilder(
      columns.map((it) => {
        if (is(it, SQL)) {
          return it;
        }
        it = it;
        const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
        it.indexConfig = it.defaultConfig;
        return clonedIndexedColumn;
      }),
      this.unique,
      true,
      this.name
    );
  }
  /**
   * Specify what index method to use. Choices are `btree`, `hash`, `gist`, `spgist`, `gin`, `brin`, or user-installed access methods like `bloom`. The default method is `btree.
   *
   * If you have the `pg_vector` extension installed in your database, you can use the `hnsw` and `ivfflat` options, which are predefined types.
   *
   * **You can always specify any string you want in the method, in case Drizzle doesn't have it natively in its types**
   *
   * @param method The name of the index method to be used
   * @param columns
   * @returns
   */
  using(method, ...columns) {
    return new IndexBuilder(
      columns.map((it) => {
        if (is(it, SQL)) {
          return it;
        }
        it = it;
        const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
        it.indexConfig = JSON.parse(JSON.stringify(it.defaultConfig));
        return clonedIndexedColumn;
      }),
      this.unique,
      true,
      this.name,
      method
    );
  }
};
__publicField(IndexBuilderOn, _a121, "PgIndexBuilderOn");
var _a122;
_a122 = entityKind;
var IndexBuilder = class {
  constructor(columns, unique, only, name, method = "btree") {
    /** @internal */
    __publicField(this, "config");
    this.config = {
      name,
      columns,
      unique,
      only,
      method
    };
  }
  concurrently() {
    this.config.concurrently = true;
    return this;
  }
  with(obj) {
    this.config.with = obj;
    return this;
  }
  where(condition) {
    this.config.where = condition;
    return this;
  }
  /** @internal */
  build(table) {
    return new Index(this.config, table);
  }
};
__publicField(IndexBuilder, _a122, "PgIndexBuilder");
var _a123;
_a123 = entityKind;
var Index = class {
  constructor(config, table) {
    __publicField(this, "config");
    this.config = { ...config, table };
  }
};
__publicField(Index, _a123, "PgIndex");
function uniqueIndex(name) {
  return new IndexBuilderOn(true, name);
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/primary-keys.js
var _a124;
_a124 = entityKind;
var PrimaryKeyBuilder = class {
  constructor(columns, name) {
    /** @internal */
    __publicField(this, "columns");
    /** @internal */
    __publicField(this, "name");
    this.columns = columns;
    this.name = name;
  }
  /** @internal */
  build(table) {
    return new PrimaryKey(table, this.columns, this.name);
  }
};
__publicField(PrimaryKeyBuilder, _a124, "PgPrimaryKeyBuilder");
var _a125;
_a125 = entityKind;
var PrimaryKey = class {
  constructor(table, columns, name) {
    __publicField(this, "columns");
    __publicField(this, "name");
    this.table = table;
    this.columns = columns;
    this.name = name;
  }
  getName() {
    return this.name ?? `${this.table[PgTable.Symbol.Name]}_${this.columns.map((column) => column.name).join("_")}_pk`;
  }
};
__publicField(PrimaryKey, _a125, "PgPrimaryKey");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/casing.js
function toSnakeCase(input) {
  const words = input.replace(/['\u2019]/g, "").match(/[\da-z]+|[A-Z]+(?![a-z])|[A-Z][\da-z]+/g) ?? [];
  return words.map((word) => word.toLowerCase()).join("_");
}
function toCamelCase(input) {
  const words = input.replace(/['\u2019]/g, "").match(/[\da-z]+|[A-Z]+(?![a-z])|[A-Z][\da-z]+/g) ?? [];
  return words.reduce((acc, word, i) => {
    const formattedWord = i === 0 ? word.toLowerCase() : `${word[0].toUpperCase()}${word.slice(1)}`;
    return acc + formattedWord;
  }, "");
}
function noopCase(input) {
  return input;
}
var _a126;
_a126 = entityKind;
var CasingCache = class {
  constructor(casing) {
    /** @internal */
    __publicField(this, "cache", {});
    __publicField(this, "cachedTables", {});
    __publicField(this, "convert");
    this.convert = casing === "snake_case" ? toSnakeCase : casing === "camelCase" ? toCamelCase : noopCase;
  }
  getColumnCasing(column) {
    if (!column.keyAsName) return column.name;
    const schema = column.table[Table.Symbol.Schema] ?? "public";
    const tableName = column.table[Table.Symbol.OriginalName];
    const key = `${schema}.${tableName}.${column.name}`;
    if (!this.cache[key]) {
      this.cacheTable(column.table);
    }
    return this.cache[key];
  }
  cacheTable(table) {
    const schema = table[Table.Symbol.Schema] ?? "public";
    const tableName = table[Table.Symbol.OriginalName];
    const tableKey = `${schema}.${tableName}`;
    if (!this.cachedTables[tableKey]) {
      for (const column of Object.values(table[Table.Symbol.Columns])) {
        const columnKey = `${tableKey}.${column.name}`;
        this.cache[columnKey] = this.convert(column.name);
      }
      this.cachedTables[tableKey] = true;
    }
  }
  clearCache() {
    this.cache = {};
    this.cachedTables = {};
  }
};
__publicField(CasingCache, _a126, "CasingCache");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/errors.js
var _a127, _b99;
var DrizzleError = class extends (_b99 = Error, _a127 = entityKind, _b99) {
  constructor({ message, cause }) {
    super(message);
    this.name = "DrizzleError";
    this.cause = cause;
  }
};
__publicField(DrizzleError, _a127, "DrizzleError");
var DrizzleQueryError = class _DrizzleQueryError extends Error {
  constructor(query, params, cause) {
    super(`Failed query: ${query}
params: ${params}`);
    this.query = query;
    this.params = params;
    this.cause = cause;
    Error.captureStackTrace(this, _DrizzleQueryError);
    if (cause) this.cause = cause;
  }
};
var _a128, _b100;
var TransactionRollbackError = class extends (_b100 = DrizzleError, _a128 = entityKind, _b100) {
  constructor() {
    super({ message: "Rollback" });
  }
};
__publicField(TransactionRollbackError, _a128, "TransactionRollbackError");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/sql/expressions/conditions.js
function bindIfParam(value, column) {
  if (isDriverValueEncoder(column) && !isSQLWrapper(value) && !is(value, Param) && !is(value, Placeholder) && !is(value, Column) && !is(value, Table) && !is(value, View)) {
    return new Param(value, column);
  }
  return value;
}
var eq = (left, right) => {
  return sql`${left} = ${bindIfParam(right, left)}`;
};
var ne = (left, right) => {
  return sql`${left} <> ${bindIfParam(right, left)}`;
};
function and(...unfilteredConditions) {
  const conditions = unfilteredConditions.filter(
    (c) => c !== void 0
  );
  if (conditions.length === 0) {
    return void 0;
  }
  if (conditions.length === 1) {
    return new SQL(conditions);
  }
  return new SQL([
    new StringChunk("("),
    sql.join(conditions, new StringChunk(" and ")),
    new StringChunk(")")
  ]);
}
function or(...unfilteredConditions) {
  const conditions = unfilteredConditions.filter(
    (c) => c !== void 0
  );
  if (conditions.length === 0) {
    return void 0;
  }
  if (conditions.length === 1) {
    return new SQL(conditions);
  }
  return new SQL([
    new StringChunk("("),
    sql.join(conditions, new StringChunk(" or ")),
    new StringChunk(")")
  ]);
}
function not(condition) {
  return sql`not ${condition}`;
}
var gt = (left, right) => {
  return sql`${left} > ${bindIfParam(right, left)}`;
};
var gte = (left, right) => {
  return sql`${left} >= ${bindIfParam(right, left)}`;
};
var lt = (left, right) => {
  return sql`${left} < ${bindIfParam(right, left)}`;
};
var lte = (left, right) => {
  return sql`${left} <= ${bindIfParam(right, left)}`;
};
function inArray(column, values) {
  if (Array.isArray(values)) {
    if (values.length === 0) {
      return sql`false`;
    }
    return sql`${column} in ${values.map((v) => bindIfParam(v, column))}`;
  }
  return sql`${column} in ${bindIfParam(values, column)}`;
}
function notInArray(column, values) {
  if (Array.isArray(values)) {
    if (values.length === 0) {
      return sql`true`;
    }
    return sql`${column} not in ${values.map((v) => bindIfParam(v, column))}`;
  }
  return sql`${column} not in ${bindIfParam(values, column)}`;
}
function isNull(value) {
  return sql`${value} is null`;
}
function isNotNull(value) {
  return sql`${value} is not null`;
}
function exists(subquery) {
  return sql`exists ${subquery}`;
}
function notExists(subquery) {
  return sql`not exists ${subquery}`;
}
function between(column, min, max) {
  return sql`${column} between ${bindIfParam(min, column)} and ${bindIfParam(
    max,
    column
  )}`;
}
function notBetween(column, min, max) {
  return sql`${column} not between ${bindIfParam(
    min,
    column
  )} and ${bindIfParam(max, column)}`;
}
function like(column, value) {
  return sql`${column} like ${value}`;
}
function notLike(column, value) {
  return sql`${column} not like ${value}`;
}
function ilike(column, value) {
  return sql`${column} ilike ${value}`;
}
function notIlike(column, value) {
  return sql`${column} not ilike ${value}`;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/sql/expressions/select.js
function asc(column) {
  return sql`${column} asc`;
}
function desc(column) {
  return sql`${column} desc`;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/relations.js
var _a129;
_a129 = entityKind;
var Relation = class {
  constructor(sourceTable, referencedTable, relationName) {
    __publicField(this, "referencedTableName");
    __publicField(this, "fieldName");
    this.sourceTable = sourceTable;
    this.referencedTable = referencedTable;
    this.relationName = relationName;
    this.referencedTableName = referencedTable[Table.Symbol.Name];
  }
};
__publicField(Relation, _a129, "Relation");
var _a130;
_a130 = entityKind;
var Relations = class {
  constructor(table, config) {
    this.table = table;
    this.config = config;
  }
};
__publicField(Relations, _a130, "Relations");
var _a131, _b101;
var _One = class _One extends (_b101 = Relation, _a131 = entityKind, _b101) {
  constructor(sourceTable, referencedTable, config, isNullable) {
    super(sourceTable, referencedTable, config?.relationName);
    this.config = config;
    this.isNullable = isNullable;
  }
  withFieldName(fieldName) {
    const relation = new _One(
      this.sourceTable,
      this.referencedTable,
      this.config,
      this.isNullable
    );
    relation.fieldName = fieldName;
    return relation;
  }
};
__publicField(_One, _a131, "One");
var One = _One;
var _a132, _b102;
var _Many = class _Many extends (_b102 = Relation, _a132 = entityKind, _b102) {
  constructor(sourceTable, referencedTable, config) {
    super(sourceTable, referencedTable, config?.relationName);
    this.config = config;
  }
  withFieldName(fieldName) {
    const relation = new _Many(
      this.sourceTable,
      this.referencedTable,
      this.config
    );
    relation.fieldName = fieldName;
    return relation;
  }
};
__publicField(_Many, _a132, "Many");
var Many = _Many;
function getOperators() {
  return {
    and,
    between,
    eq,
    exists,
    gt,
    gte,
    ilike,
    inArray,
    isNull,
    isNotNull,
    like,
    lt,
    lte,
    ne,
    not,
    notBetween,
    notExists,
    notLike,
    notIlike,
    notInArray,
    or,
    sql
  };
}
function getOrderByOperators() {
  return {
    sql,
    asc,
    desc
  };
}
function extractTablesRelationalConfig(schema, configHelpers) {
  if (Object.keys(schema).length === 1 && "default" in schema && !is(schema["default"], Table)) {
    schema = schema["default"];
  }
  const tableNamesMap = {};
  const relationsBuffer = {};
  const tablesConfig = {};
  for (const [key, value] of Object.entries(schema)) {
    if (is(value, Table)) {
      const dbName = getTableUniqueName(value);
      const bufferedRelations = relationsBuffer[dbName];
      tableNamesMap[dbName] = key;
      tablesConfig[key] = {
        tsName: key,
        dbName: value[Table.Symbol.Name],
        schema: value[Table.Symbol.Schema],
        columns: value[Table.Symbol.Columns],
        relations: bufferedRelations?.relations ?? {},
        primaryKey: bufferedRelations?.primaryKey ?? []
      };
      for (const column of Object.values(
        value[Table.Symbol.Columns]
      )) {
        if (column.primary) {
          tablesConfig[key].primaryKey.push(column);
        }
      }
      const extraConfig = value[Table.Symbol.ExtraConfigBuilder]?.(value[Table.Symbol.ExtraConfigColumns]);
      if (extraConfig) {
        for (const configEntry of Object.values(extraConfig)) {
          if (is(configEntry, PrimaryKeyBuilder)) {
            tablesConfig[key].primaryKey.push(...configEntry.columns);
          }
        }
      }
    } else if (is(value, Relations)) {
      const dbName = getTableUniqueName(value.table);
      const tableName = tableNamesMap[dbName];
      const relations2 = value.config(
        configHelpers(value.table)
      );
      let primaryKey;
      for (const [relationName, relation] of Object.entries(relations2)) {
        if (tableName) {
          const tableConfig = tablesConfig[tableName];
          tableConfig.relations[relationName] = relation;
          if (primaryKey) {
            tableConfig.primaryKey.push(...primaryKey);
          }
        } else {
          if (!(dbName in relationsBuffer)) {
            relationsBuffer[dbName] = {
              relations: {},
              primaryKey
            };
          }
          relationsBuffer[dbName].relations[relationName] = relation;
        }
      }
    }
  }
  return { tables: tablesConfig, tableNamesMap };
}
function createOne(sourceTable) {
  return function one(table, config) {
    return new One(
      sourceTable,
      table,
      config,
      config?.fields.reduce((res, f) => res && f.notNull, true) ?? false
    );
  };
}
function createMany(sourceTable) {
  return function many(referencedTable, config) {
    return new Many(sourceTable, referencedTable, config);
  };
}
function normalizeRelation(schema, tableNamesMap, relation) {
  if (is(relation, One) && relation.config) {
    return {
      fields: relation.config.fields,
      references: relation.config.references
    };
  }
  const referencedTableTsName = tableNamesMap[getTableUniqueName(relation.referencedTable)];
  if (!referencedTableTsName) {
    throw new Error(
      `Table "${relation.referencedTable[Table.Symbol.Name]}" not found in schema`
    );
  }
  const referencedTableConfig = schema[referencedTableTsName];
  if (!referencedTableConfig) {
    throw new Error(`Table "${referencedTableTsName}" not found in schema`);
  }
  const sourceTable = relation.sourceTable;
  const sourceTableTsName = tableNamesMap[getTableUniqueName(sourceTable)];
  if (!sourceTableTsName) {
    throw new Error(
      `Table "${sourceTable[Table.Symbol.Name]}" not found in schema`
    );
  }
  const reverseRelations = [];
  for (const referencedTableRelation of Object.values(
    referencedTableConfig.relations
  )) {
    if (relation.relationName && relation !== referencedTableRelation && referencedTableRelation.relationName === relation.relationName || !relation.relationName && referencedTableRelation.referencedTable === relation.sourceTable) {
      reverseRelations.push(referencedTableRelation);
    }
  }
  if (reverseRelations.length > 1) {
    throw relation.relationName ? new Error(
      `There are multiple relations with name "${relation.relationName}" in table "${referencedTableTsName}"`
    ) : new Error(
      `There are multiple relations between "${referencedTableTsName}" and "${relation.sourceTable[Table.Symbol.Name]}". Please specify relation name`
    );
  }
  if (reverseRelations[0] && is(reverseRelations[0], One) && reverseRelations[0].config) {
    return {
      fields: reverseRelations[0].config.references,
      references: reverseRelations[0].config.fields
    };
  }
  throw new Error(
    `There is not enough information to infer relation "${sourceTableTsName}.${relation.fieldName}"`
  );
}
function createTableRelationsHelpers(sourceTable) {
  return {
    one: createOne(sourceTable),
    many: createMany(sourceTable)
  };
}
function mapRelationalRow(tablesConfig, tableConfig, row, buildQueryResultSelection, mapColumnValue = (value) => value) {
  const result = {};
  for (const [
    selectionItemIndex,
    selectionItem
  ] of buildQueryResultSelection.entries()) {
    if (selectionItem.isJson) {
      const relation = tableConfig.relations[selectionItem.tsKey];
      const rawSubRows = row[selectionItemIndex];
      const subRows = typeof rawSubRows === "string" ? JSON.parse(rawSubRows) : rawSubRows;
      result[selectionItem.tsKey] = is(relation, One) ? subRows && mapRelationalRow(
        tablesConfig,
        tablesConfig[selectionItem.relationTableTsKey],
        subRows,
        selectionItem.selection,
        mapColumnValue
      ) : subRows.map(
        (subRow) => mapRelationalRow(
          tablesConfig,
          tablesConfig[selectionItem.relationTableTsKey],
          subRow,
          selectionItem.selection,
          mapColumnValue
        )
      );
    } else {
      const value = mapColumnValue(row[selectionItemIndex]);
      const field = selectionItem.field;
      let decoder;
      if (is(field, Column)) {
        decoder = field;
      } else if (is(field, SQL)) {
        decoder = field.decoder;
      } else {
        decoder = field.sql.decoder;
      }
      result[selectionItem.tsKey] = value === null ? null : decoder.mapFromDriverValue(value);
    }
  }
  return result;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/view-base.js
var _a133, _b103;
var PgViewBase = class extends (_b103 = View, _a133 = entityKind, _b103) {
};
__publicField(PgViewBase, _a133, "PgViewBase");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/dialect.js
var _a134;
_a134 = entityKind;
var PgDialect = class {
  constructor(config) {
    /** @internal */
    __publicField(this, "casing");
    this.casing = new CasingCache(config?.casing);
  }
  async migrate(migrations, session, config) {
    const migrationsTable = typeof config === "string" ? "__drizzle_migrations" : config.migrationsTable ?? "__drizzle_migrations";
    const migrationsSchema = typeof config === "string" ? "drizzle" : config.migrationsSchema ?? "drizzle";
    const migrationTableCreate = sql`
			CREATE TABLE IF NOT EXISTS ${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)} (
				id SERIAL PRIMARY KEY,
				hash text NOT NULL,
				created_at bigint
			)
		`;
    await session.execute(sql`CREATE SCHEMA IF NOT EXISTS ${sql.identifier(migrationsSchema)}`);
    await session.execute(migrationTableCreate);
    const dbMigrations = await session.all(
      sql`select id, hash, created_at from ${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)} order by created_at desc limit 1`
    );
    const lastDbMigration = dbMigrations[0];
    await session.transaction(async (tx) => {
      for await (const migration of migrations) {
        if (!lastDbMigration || Number(lastDbMigration.created_at) < migration.folderMillis) {
          for (const stmt of migration.sql) {
            await tx.execute(sql.raw(stmt));
          }
          await tx.execute(
            sql`insert into ${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)} ("hash", "created_at") values(${migration.hash}, ${migration.folderMillis})`
          );
        }
      }
    });
  }
  escapeName(name) {
    return `"${name.replace(/"/g, '""')}"`;
  }
  escapeParam(num) {
    return `$${num + 1}`;
  }
  escapeString(str) {
    return `'${str.replace(/'/g, "''")}'`;
  }
  buildWithCTE(queries) {
    if (!queries?.length) return void 0;
    const withSqlChunks = [sql`with `];
    for (const [i, w] of queries.entries()) {
      withSqlChunks.push(sql`${sql.identifier(w._.alias)} as (${w._.sql})`);
      if (i < queries.length - 1) {
        withSqlChunks.push(sql`, `);
      }
    }
    withSqlChunks.push(sql` `);
    return sql.join(withSqlChunks);
  }
  buildDeleteQuery({ table, where, returning, withList }) {
    const withSql = this.buildWithCTE(withList);
    const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
    const whereSql = where ? sql` where ${where}` : void 0;
    return sql`${withSql}delete from ${table}${whereSql}${returningSql}`;
  }
  buildUpdateSet(table, set) {
    const tableColumns = table[Table.Symbol.Columns];
    const columnNames = Object.keys(tableColumns).filter(
      (colName) => set[colName] !== void 0 || tableColumns[colName]?.onUpdateFn !== void 0
    );
    const setSize = columnNames.length;
    return sql.join(columnNames.flatMap((colName, i) => {
      const col = tableColumns[colName];
      const onUpdateFnResult = col.onUpdateFn?.();
      const value = set[colName] ?? (is(onUpdateFnResult, SQL) ? onUpdateFnResult : sql.param(onUpdateFnResult, col));
      const res = sql`${sql.identifier(this.casing.getColumnCasing(col))} = ${value}`;
      if (i < setSize - 1) {
        return [res, sql.raw(", ")];
      }
      return [res];
    }));
  }
  buildUpdateQuery({ table, set, where, returning, withList, from, joins }) {
    const withSql = this.buildWithCTE(withList);
    const tableName = table[PgTable.Symbol.Name];
    const tableSchema = table[PgTable.Symbol.Schema];
    const origTableName = table[PgTable.Symbol.OriginalName];
    const alias = tableName === origTableName ? void 0 : tableName;
    const tableSql = sql`${tableSchema ? sql`${sql.identifier(tableSchema)}.` : void 0}${sql.identifier(origTableName)}${alias && sql` ${sql.identifier(alias)}`}`;
    const setSql = this.buildUpdateSet(table, set);
    const fromSql = from && sql.join([sql.raw(" from "), this.buildFromTable(from)]);
    const joinsSql = this.buildJoins(joins);
    const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: !from })}` : void 0;
    const whereSql = where ? sql` where ${where}` : void 0;
    return sql`${withSql}update ${tableSql} set ${setSql}${fromSql}${joinsSql}${whereSql}${returningSql}`;
  }
  /**
   * Builds selection SQL with provided fields/expressions
   *
   * Examples:
   *
   * `select <selection> from`
   *
   * `insert ... returning <selection>`
   *
   * If `isSingleTable` is true, then columns won't be prefixed with table name
   */
  buildSelection(fields, { isSingleTable = false } = {}) {
    const columnsLen = fields.length;
    const chunks = fields.flatMap(({ field }, i) => {
      const chunk = [];
      if (is(field, SQL.Aliased) && field.isSelectionField) {
        chunk.push(sql.identifier(field.fieldAlias));
      } else if (is(field, SQL.Aliased) || is(field, SQL)) {
        const query = is(field, SQL.Aliased) ? field.sql : field;
        if (isSingleTable) {
          chunk.push(
            new SQL(
              query.queryChunks.map((c) => {
                if (is(c, PgColumn)) {
                  return sql.identifier(this.casing.getColumnCasing(c));
                }
                return c;
              })
            )
          );
        } else {
          chunk.push(query);
        }
        if (is(field, SQL.Aliased)) {
          chunk.push(sql` as ${sql.identifier(field.fieldAlias)}`);
        }
      } else if (is(field, Column)) {
        if (isSingleTable) {
          chunk.push(sql.identifier(this.casing.getColumnCasing(field)));
        } else {
          chunk.push(field);
        }
      } else if (is(field, Subquery)) {
        const entries = Object.entries(field._.selectedFields);
        if (entries.length === 1) {
          const entry = entries[0][1];
          const fieldDecoder = is(entry, SQL) ? entry.decoder : is(entry, Column) ? { mapFromDriverValue: (v) => entry.mapFromDriverValue(v) } : entry.sql.decoder;
          if (fieldDecoder) {
            field._.sql.decoder = fieldDecoder;
          }
        }
        chunk.push(field);
      }
      if (i < columnsLen - 1) {
        chunk.push(sql`, `);
      }
      return chunk;
    });
    return sql.join(chunks);
  }
  buildJoins(joins) {
    if (!joins || joins.length === 0) {
      return void 0;
    }
    const joinsArray = [];
    for (const [index, joinMeta] of joins.entries()) {
      if (index === 0) {
        joinsArray.push(sql` `);
      }
      const table = joinMeta.table;
      const lateralSql = joinMeta.lateral ? sql` lateral` : void 0;
      const onSql = joinMeta.on ? sql` on ${joinMeta.on}` : void 0;
      if (is(table, PgTable)) {
        const tableName = table[PgTable.Symbol.Name];
        const tableSchema = table[PgTable.Symbol.Schema];
        const origTableName = table[PgTable.Symbol.OriginalName];
        const alias = tableName === origTableName ? void 0 : joinMeta.alias;
        joinsArray.push(
          sql`${sql.raw(joinMeta.joinType)} join${lateralSql} ${tableSchema ? sql`${sql.identifier(tableSchema)}.` : void 0}${sql.identifier(origTableName)}${alias && sql` ${sql.identifier(alias)}`}${onSql}`
        );
      } else if (is(table, View)) {
        const viewName = table[ViewBaseConfig].name;
        const viewSchema = table[ViewBaseConfig].schema;
        const origViewName = table[ViewBaseConfig].originalName;
        const alias = viewName === origViewName ? void 0 : joinMeta.alias;
        joinsArray.push(
          sql`${sql.raw(joinMeta.joinType)} join${lateralSql} ${viewSchema ? sql`${sql.identifier(viewSchema)}.` : void 0}${sql.identifier(origViewName)}${alias && sql` ${sql.identifier(alias)}`}${onSql}`
        );
      } else {
        joinsArray.push(
          sql`${sql.raw(joinMeta.joinType)} join${lateralSql} ${table}${onSql}`
        );
      }
      if (index < joins.length - 1) {
        joinsArray.push(sql` `);
      }
    }
    return sql.join(joinsArray);
  }
  buildFromTable(table) {
    if (is(table, Table) && table[Table.Symbol.IsAlias]) {
      let fullName = sql`${sql.identifier(table[Table.Symbol.OriginalName])}`;
      if (table[Table.Symbol.Schema]) {
        fullName = sql`${sql.identifier(table[Table.Symbol.Schema])}.${fullName}`;
      }
      return sql`${fullName} ${sql.identifier(table[Table.Symbol.Name])}`;
    }
    return table;
  }
  buildSelectQuery({
    withList,
    fields,
    fieldsFlat,
    where,
    having,
    table,
    joins,
    orderBy,
    groupBy,
    limit,
    offset,
    lockingClause,
    distinct,
    setOperators
  }) {
    const fieldsList = fieldsFlat ?? orderSelectedFields(fields);
    for (const f of fieldsList) {
      if (is(f.field, Column) && getTableName(f.field.table) !== (is(table, Subquery) ? table._.alias : is(table, PgViewBase) ? table[ViewBaseConfig].name : is(table, SQL) ? void 0 : getTableName(table)) && !((table2) => joins?.some(
        ({ alias }) => alias === (table2[Table.Symbol.IsAlias] ? getTableName(table2) : table2[Table.Symbol.BaseName])
      ))(f.field.table)) {
        const tableName = getTableName(f.field.table);
        throw new Error(
          `Your "${f.path.join("->")}" field references a column "${tableName}"."${f.field.name}", but the table "${tableName}" is not part of the query! Did you forget to join it?`
        );
      }
    }
    const isSingleTable = !joins || joins.length === 0;
    const withSql = this.buildWithCTE(withList);
    let distinctSql;
    if (distinct) {
      distinctSql = distinct === true ? sql` distinct` : sql` distinct on (${sql.join(distinct.on, sql`, `)})`;
    }
    const selection = this.buildSelection(fieldsList, { isSingleTable });
    const tableSql = this.buildFromTable(table);
    const joinsSql = this.buildJoins(joins);
    const whereSql = where ? sql` where ${where}` : void 0;
    const havingSql = having ? sql` having ${having}` : void 0;
    let orderBySql;
    if (orderBy && orderBy.length > 0) {
      orderBySql = sql` order by ${sql.join(orderBy, sql`, `)}`;
    }
    let groupBySql;
    if (groupBy && groupBy.length > 0) {
      groupBySql = sql` group by ${sql.join(groupBy, sql`, `)}`;
    }
    const limitSql = typeof limit === "object" || typeof limit === "number" && limit >= 0 ? sql` limit ${limit}` : void 0;
    const offsetSql = offset ? sql` offset ${offset}` : void 0;
    const lockingClauseSql = sql.empty();
    if (lockingClause) {
      const clauseSql = sql` for ${sql.raw(lockingClause.strength)}`;
      if (lockingClause.config.of) {
        clauseSql.append(
          sql` of ${sql.join(
            Array.isArray(lockingClause.config.of) ? lockingClause.config.of : [lockingClause.config.of],
            sql`, `
          )}`
        );
      }
      if (lockingClause.config.noWait) {
        clauseSql.append(sql` nowait`);
      } else if (lockingClause.config.skipLocked) {
        clauseSql.append(sql` skip locked`);
      }
      lockingClauseSql.append(clauseSql);
    }
    const finalQuery = sql`${withSql}select${distinctSql} ${selection} from ${tableSql}${joinsSql}${whereSql}${groupBySql}${havingSql}${orderBySql}${limitSql}${offsetSql}${lockingClauseSql}`;
    if (setOperators.length > 0) {
      return this.buildSetOperations(finalQuery, setOperators);
    }
    return finalQuery;
  }
  buildSetOperations(leftSelect, setOperators) {
    const [setOperator, ...rest] = setOperators;
    if (!setOperator) {
      throw new Error("Cannot pass undefined values to any set operator");
    }
    if (rest.length === 0) {
      return this.buildSetOperationQuery({ leftSelect, setOperator });
    }
    return this.buildSetOperations(
      this.buildSetOperationQuery({ leftSelect, setOperator }),
      rest
    );
  }
  buildSetOperationQuery({
    leftSelect,
    setOperator: { type, isAll, rightSelect, limit, orderBy, offset }
  }) {
    const leftChunk = sql`(${leftSelect.getSQL()}) `;
    const rightChunk = sql`(${rightSelect.getSQL()})`;
    let orderBySql;
    if (orderBy && orderBy.length > 0) {
      const orderByValues = [];
      for (const singleOrderBy of orderBy) {
        if (is(singleOrderBy, PgColumn)) {
          orderByValues.push(sql.identifier(singleOrderBy.name));
        } else if (is(singleOrderBy, SQL)) {
          for (let i = 0; i < singleOrderBy.queryChunks.length; i++) {
            const chunk = singleOrderBy.queryChunks[i];
            if (is(chunk, PgColumn)) {
              singleOrderBy.queryChunks[i] = sql.identifier(chunk.name);
            }
          }
          orderByValues.push(sql`${singleOrderBy}`);
        } else {
          orderByValues.push(sql`${singleOrderBy}`);
        }
      }
      orderBySql = sql` order by ${sql.join(orderByValues, sql`, `)} `;
    }
    const limitSql = typeof limit === "object" || typeof limit === "number" && limit >= 0 ? sql` limit ${limit}` : void 0;
    const operatorChunk = sql.raw(`${type} ${isAll ? "all " : ""}`);
    const offsetSql = offset ? sql` offset ${offset}` : void 0;
    return sql`${leftChunk}${operatorChunk}${rightChunk}${orderBySql}${limitSql}${offsetSql}`;
  }
  buildInsertQuery({ table, values: valuesOrSelect, onConflict, returning, withList, select, overridingSystemValue_ }) {
    const valuesSqlList = [];
    const columns = table[Table.Symbol.Columns];
    const colEntries = Object.entries(columns).filter(([_, col]) => !col.shouldDisableInsert());
    const insertOrder = colEntries.map(
      ([, column]) => sql.identifier(this.casing.getColumnCasing(column))
    );
    if (select) {
      const select2 = valuesOrSelect;
      if (is(select2, SQL)) {
        valuesSqlList.push(select2);
      } else {
        valuesSqlList.push(select2.getSQL());
      }
    } else {
      const values = valuesOrSelect;
      valuesSqlList.push(sql.raw("values "));
      for (const [valueIndex, value] of values.entries()) {
        const valueList = [];
        for (const [fieldName, col] of colEntries) {
          const colValue = value[fieldName];
          if (colValue === void 0 || is(colValue, Param) && colValue.value === void 0) {
            if (col.defaultFn !== void 0) {
              const defaultFnResult = col.defaultFn();
              const defaultValue = is(defaultFnResult, SQL) ? defaultFnResult : sql.param(defaultFnResult, col);
              valueList.push(defaultValue);
            } else if (!col.default && col.onUpdateFn !== void 0) {
              const onUpdateFnResult = col.onUpdateFn();
              const newValue = is(onUpdateFnResult, SQL) ? onUpdateFnResult : sql.param(onUpdateFnResult, col);
              valueList.push(newValue);
            } else {
              valueList.push(sql`default`);
            }
          } else {
            valueList.push(colValue);
          }
        }
        valuesSqlList.push(valueList);
        if (valueIndex < values.length - 1) {
          valuesSqlList.push(sql`, `);
        }
      }
    }
    const withSql = this.buildWithCTE(withList);
    const valuesSql = sql.join(valuesSqlList);
    const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
    const onConflictSql = onConflict ? sql` on conflict ${onConflict}` : void 0;
    const overridingSql = overridingSystemValue_ === true ? sql`overriding system value ` : void 0;
    return sql`${withSql}insert into ${table} ${insertOrder} ${overridingSql}${valuesSql}${onConflictSql}${returningSql}`;
  }
  buildRefreshMaterializedViewQuery({ view, concurrently, withNoData }) {
    const concurrentlySql = concurrently ? sql` concurrently` : void 0;
    const withNoDataSql = withNoData ? sql` with no data` : void 0;
    return sql`refresh materialized view${concurrentlySql} ${view}${withNoDataSql}`;
  }
  prepareTyping(encoder) {
    if (is(encoder, PgJsonb) || is(encoder, PgJson)) {
      return "json";
    } else if (is(encoder, PgNumeric)) {
      return "decimal";
    } else if (is(encoder, PgTime)) {
      return "time";
    } else if (is(encoder, PgTimestamp) || is(encoder, PgTimestampString)) {
      return "timestamp";
    } else if (is(encoder, PgDate) || is(encoder, PgDateString)) {
      return "date";
    } else if (is(encoder, PgUUID)) {
      return "uuid";
    } else {
      return "none";
    }
  }
  sqlToQuery(sql2, invokeSource) {
    return sql2.toQuery({
      casing: this.casing,
      escapeName: this.escapeName,
      escapeParam: this.escapeParam,
      escapeString: this.escapeString,
      prepareTyping: this.prepareTyping,
      invokeSource
    });
  }
  // buildRelationalQueryWithPK({
  // 	fullSchema,
  // 	schema,
  // 	tableNamesMap,
  // 	table,
  // 	tableConfig,
  // 	queryConfig: config,
  // 	tableAlias,
  // 	isRoot = false,
  // 	joinOn,
  // }: {
  // 	fullSchema: Record<string, unknown>;
  // 	schema: TablesRelationalConfig;
  // 	tableNamesMap: Record<string, string>;
  // 	table: PgTable;
  // 	tableConfig: TableRelationalConfig;
  // 	queryConfig: true | DBQueryConfig<'many', true>;
  // 	tableAlias: string;
  // 	isRoot?: boolean;
  // 	joinOn?: SQL;
  // }): BuildRelationalQueryResult<PgTable, PgColumn> {
  // 	// For { "<relation>": true }, return a table with selection of all columns
  // 	if (config === true) {
  // 		const selectionEntries = Object.entries(tableConfig.columns);
  // 		const selection: BuildRelationalQueryResult<PgTable, PgColumn>['selection'] = selectionEntries.map((
  // 			[key, value],
  // 		) => ({
  // 			dbKey: value.name,
  // 			tsKey: key,
  // 			field: value as PgColumn,
  // 			relationTableTsKey: undefined,
  // 			isJson: false,
  // 			selection: [],
  // 		}));
  // 		return {
  // 			tableTsKey: tableConfig.tsName,
  // 			sql: table,
  // 			selection,
  // 		};
  // 	}
  // 	// let selection: BuildRelationalQueryResult<PgTable, PgColumn>['selection'] = [];
  // 	// let selectionForBuild = selection;
  // 	const aliasedColumns = Object.fromEntries(
  // 		Object.entries(tableConfig.columns).map(([key, value]) => [key, aliasedTableColumn(value, tableAlias)]),
  // 	);
  // 	const aliasedRelations = Object.fromEntries(
  // 		Object.entries(tableConfig.relations).map(([key, value]) => [key, aliasedRelation(value, tableAlias)]),
  // 	);
  // 	const aliasedFields = Object.assign({}, aliasedColumns, aliasedRelations);
  // 	let where, hasUserDefinedWhere;
  // 	if (config.where) {
  // 		const whereSql = typeof config.where === 'function' ? config.where(aliasedFields, operators) : config.where;
  // 		where = whereSql && mapColumnsInSQLToAlias(whereSql, tableAlias);
  // 		hasUserDefinedWhere = !!where;
  // 	}
  // 	where = and(joinOn, where);
  // 	// const fieldsSelection: { tsKey: string; value: PgColumn | SQL.Aliased; isExtra?: boolean }[] = [];
  // 	let joins: Join[] = [];
  // 	let selectedColumns: string[] = [];
  // 	// Figure out which columns to select
  // 	if (config.columns) {
  // 		let isIncludeMode = false;
  // 		for (const [field, value] of Object.entries(config.columns)) {
  // 			if (value === undefined) {
  // 				continue;
  // 			}
  // 			if (field in tableConfig.columns) {
  // 				if (!isIncludeMode && value === true) {
  // 					isIncludeMode = true;
  // 				}
  // 				selectedColumns.push(field);
  // 			}
  // 		}
  // 		if (selectedColumns.length > 0) {
  // 			selectedColumns = isIncludeMode
  // 				? selectedColumns.filter((c) => config.columns?.[c] === true)
  // 				: Object.keys(tableConfig.columns).filter((key) => !selectedColumns.includes(key));
  // 		}
  // 	} else {
  // 		// Select all columns if selection is not specified
  // 		selectedColumns = Object.keys(tableConfig.columns);
  // 	}
  // 	// for (const field of selectedColumns) {
  // 	// 	const column = tableConfig.columns[field]! as PgColumn;
  // 	// 	fieldsSelection.push({ tsKey: field, value: column });
  // 	// }
  // 	let initiallySelectedRelations: {
  // 		tsKey: string;
  // 		queryConfig: true | DBQueryConfig<'many', false>;
  // 		relation: Relation;
  // 	}[] = [];
  // 	// let selectedRelations: BuildRelationalQueryResult<PgTable, PgColumn>['selection'] = [];
  // 	// Figure out which relations to select
  // 	if (config.with) {
  // 		initiallySelectedRelations = Object.entries(config.with)
  // 			.filter((entry): entry is [typeof entry[0], NonNullable<typeof entry[1]>] => !!entry[1])
  // 			.map(([tsKey, queryConfig]) => ({ tsKey, queryConfig, relation: tableConfig.relations[tsKey]! }));
  // 	}
  // 	const manyRelations = initiallySelectedRelations.filter((r) =>
  // 		is(r.relation, Many)
  // 		&& (schema[tableNamesMap[r.relation.referencedTable[Table.Symbol.Name]]!]?.primaryKey.length ?? 0) > 0
  // 	);
  // 	// If this is the last Many relation (or there are no Many relations), we are on the innermost subquery level
  // 	const isInnermostQuery = manyRelations.length < 2;
  // 	const selectedExtras: {
  // 		tsKey: string;
  // 		value: SQL.Aliased;
  // 	}[] = [];
  // 	// Figure out which extras to select
  // 	if (isInnermostQuery && config.extras) {
  // 		const extras = typeof config.extras === 'function'
  // 			? config.extras(aliasedFields, { sql })
  // 			: config.extras;
  // 		for (const [tsKey, value] of Object.entries(extras)) {
  // 			selectedExtras.push({
  // 				tsKey,
  // 				value: mapColumnsInAliasedSQLToAlias(value, tableAlias),
  // 			});
  // 		}
  // 	}
  // 	// Transform `fieldsSelection` into `selection`
  // 	// `fieldsSelection` shouldn't be used after this point
  // 	// for (const { tsKey, value, isExtra } of fieldsSelection) {
  // 	// 	selection.push({
  // 	// 		dbKey: is(value, SQL.Aliased) ? value.fieldAlias : tableConfig.columns[tsKey]!.name,
  // 	// 		tsKey,
  // 	// 		field: is(value, Column) ? aliasedTableColumn(value, tableAlias) : value,
  // 	// 		relationTableTsKey: undefined,
  // 	// 		isJson: false,
  // 	// 		isExtra,
  // 	// 		selection: [],
  // 	// 	});
  // 	// }
  // 	let orderByOrig = typeof config.orderBy === 'function'
  // 		? config.orderBy(aliasedFields, orderByOperators)
  // 		: config.orderBy ?? [];
  // 	if (!Array.isArray(orderByOrig)) {
  // 		orderByOrig = [orderByOrig];
  // 	}
  // 	const orderBy = orderByOrig.map((orderByValue) => {
  // 		if (is(orderByValue, Column)) {
  // 			return aliasedTableColumn(orderByValue, tableAlias) as PgColumn;
  // 		}
  // 		return mapColumnsInSQLToAlias(orderByValue, tableAlias);
  // 	});
  // 	const limit = isInnermostQuery ? config.limit : undefined;
  // 	const offset = isInnermostQuery ? config.offset : undefined;
  // 	// For non-root queries without additional config except columns, return a table with selection
  // 	if (
  // 		!isRoot
  // 		&& initiallySelectedRelations.length === 0
  // 		&& selectedExtras.length === 0
  // 		&& !where
  // 		&& orderBy.length === 0
  // 		&& limit === undefined
  // 		&& offset === undefined
  // 	) {
  // 		return {
  // 			tableTsKey: tableConfig.tsName,
  // 			sql: table,
  // 			selection: selectedColumns.map((key) => ({
  // 				dbKey: tableConfig.columns[key]!.name,
  // 				tsKey: key,
  // 				field: tableConfig.columns[key] as PgColumn,
  // 				relationTableTsKey: undefined,
  // 				isJson: false,
  // 				selection: [],
  // 			})),
  // 		};
  // 	}
  // 	const selectedRelationsWithoutPK:
  // 	// Process all relations without primary keys, because they need to be joined differently and will all be on the same query level
  // 	for (
  // 		const {
  // 			tsKey: selectedRelationTsKey,
  // 			queryConfig: selectedRelationConfigValue,
  // 			relation,
  // 		} of initiallySelectedRelations
  // 	) {
  // 		const normalizedRelation = normalizeRelation(schema, tableNamesMap, relation);
  // 		const relationTableName = relation.referencedTable[Table.Symbol.Name];
  // 		const relationTableTsName = tableNamesMap[relationTableName]!;
  // 		const relationTable = schema[relationTableTsName]!;
  // 		if (relationTable.primaryKey.length > 0) {
  // 			continue;
  // 		}
  // 		const relationTableAlias = `${tableAlias}_${selectedRelationTsKey}`;
  // 		const joinOn = and(
  // 			...normalizedRelation.fields.map((field, i) =>
  // 				eq(
  // 					aliasedTableColumn(normalizedRelation.references[i]!, relationTableAlias),
  // 					aliasedTableColumn(field, tableAlias),
  // 				)
  // 			),
  // 		);
  // 		const builtRelation = this.buildRelationalQueryWithoutPK({
  // 			fullSchema,
  // 			schema,
  // 			tableNamesMap,
  // 			table: fullSchema[relationTableTsName] as PgTable,
  // 			tableConfig: schema[relationTableTsName]!,
  // 			queryConfig: selectedRelationConfigValue,
  // 			tableAlias: relationTableAlias,
  // 			joinOn,
  // 			nestedQueryRelation: relation,
  // 		});
  // 		const field = sql`${sql.identifier(relationTableAlias)}.${sql.identifier('data')}`.as(selectedRelationTsKey);
  // 		joins.push({
  // 			on: sql`true`,
  // 			table: new Subquery(builtRelation.sql as SQL, {}, relationTableAlias),
  // 			alias: relationTableAlias,
  // 			joinType: 'left',
  // 			lateral: true,
  // 		});
  // 		selectedRelations.push({
  // 			dbKey: selectedRelationTsKey,
  // 			tsKey: selectedRelationTsKey,
  // 			field,
  // 			relationTableTsKey: relationTableTsName,
  // 			isJson: true,
  // 			selection: builtRelation.selection,
  // 		});
  // 	}
  // 	const oneRelations = initiallySelectedRelations.filter((r): r is typeof r & { relation: One } =>
  // 		is(r.relation, One)
  // 	);
  // 	// Process all One relations with PKs, because they can all be joined on the same level
  // 	for (
  // 		const {
  // 			tsKey: selectedRelationTsKey,
  // 			queryConfig: selectedRelationConfigValue,
  // 			relation,
  // 		} of oneRelations
  // 	) {
  // 		const normalizedRelation = normalizeRelation(schema, tableNamesMap, relation);
  // 		const relationTableName = relation.referencedTable[Table.Symbol.Name];
  // 		const relationTableTsName = tableNamesMap[relationTableName]!;
  // 		const relationTableAlias = `${tableAlias}_${selectedRelationTsKey}`;
  // 		const relationTable = schema[relationTableTsName]!;
  // 		if (relationTable.primaryKey.length === 0) {
  // 			continue;
  // 		}
  // 		const joinOn = and(
  // 			...normalizedRelation.fields.map((field, i) =>
  // 				eq(
  // 					aliasedTableColumn(normalizedRelation.references[i]!, relationTableAlias),
  // 					aliasedTableColumn(field, tableAlias),
  // 				)
  // 			),
  // 		);
  // 		const builtRelation = this.buildRelationalQueryWithPK({
  // 			fullSchema,
  // 			schema,
  // 			tableNamesMap,
  // 			table: fullSchema[relationTableTsName] as PgTable,
  // 			tableConfig: schema[relationTableTsName]!,
  // 			queryConfig: selectedRelationConfigValue,
  // 			tableAlias: relationTableAlias,
  // 			joinOn,
  // 		});
  // 		const field = sql`case when ${sql.identifier(relationTableAlias)} is null then null else json_build_array(${
  // 			sql.join(
  // 				builtRelation.selection.map(({ field }) =>
  // 					is(field, SQL.Aliased)
  // 						? sql`${sql.identifier(relationTableAlias)}.${sql.identifier(field.fieldAlias)}`
  // 						: is(field, Column)
  // 						? aliasedTableColumn(field, relationTableAlias)
  // 						: field
  // 				),
  // 				sql`, `,
  // 			)
  // 		}) end`.as(selectedRelationTsKey);
  // 		const isLateralJoin = is(builtRelation.sql, SQL);
  // 		joins.push({
  // 			on: isLateralJoin ? sql`true` : joinOn,
  // 			table: is(builtRelation.sql, SQL)
  // 				? new Subquery(builtRelation.sql, {}, relationTableAlias)
  // 				: aliasedTable(builtRelation.sql, relationTableAlias),
  // 			alias: relationTableAlias,
  // 			joinType: 'left',
  // 			lateral: is(builtRelation.sql, SQL),
  // 		});
  // 		selectedRelations.push({
  // 			dbKey: selectedRelationTsKey,
  // 			tsKey: selectedRelationTsKey,
  // 			field,
  // 			relationTableTsKey: relationTableTsName,
  // 			isJson: true,
  // 			selection: builtRelation.selection,
  // 		});
  // 	}
  // 	let distinct: PgSelectConfig['distinct'];
  // 	let tableFrom: PgTable | Subquery = table;
  // 	// Process first Many relation - each one requires a nested subquery
  // 	const manyRelation = manyRelations[0];
  // 	if (manyRelation) {
  // 		const {
  // 			tsKey: selectedRelationTsKey,
  // 			queryConfig: selectedRelationQueryConfig,
  // 			relation,
  // 		} = manyRelation;
  // 		distinct = {
  // 			on: tableConfig.primaryKey.map((c) => aliasedTableColumn(c as PgColumn, tableAlias)),
  // 		};
  // 		const normalizedRelation = normalizeRelation(schema, tableNamesMap, relation);
  // 		const relationTableName = relation.referencedTable[Table.Symbol.Name];
  // 		const relationTableTsName = tableNamesMap[relationTableName]!;
  // 		const relationTableAlias = `${tableAlias}_${selectedRelationTsKey}`;
  // 		const joinOn = and(
  // 			...normalizedRelation.fields.map((field, i) =>
  // 				eq(
  // 					aliasedTableColumn(normalizedRelation.references[i]!, relationTableAlias),
  // 					aliasedTableColumn(field, tableAlias),
  // 				)
  // 			),
  // 		);
  // 		const builtRelationJoin = this.buildRelationalQueryWithPK({
  // 			fullSchema,
  // 			schema,
  // 			tableNamesMap,
  // 			table: fullSchema[relationTableTsName] as PgTable,
  // 			tableConfig: schema[relationTableTsName]!,
  // 			queryConfig: selectedRelationQueryConfig,
  // 			tableAlias: relationTableAlias,
  // 			joinOn,
  // 		});
  // 		const builtRelationSelectionField = sql`case when ${
  // 			sql.identifier(relationTableAlias)
  // 		} is null then '[]' else json_agg(json_build_array(${
  // 			sql.join(
  // 				builtRelationJoin.selection.map(({ field }) =>
  // 					is(field, SQL.Aliased)
  // 						? sql`${sql.identifier(relationTableAlias)}.${sql.identifier(field.fieldAlias)}`
  // 						: is(field, Column)
  // 						? aliasedTableColumn(field, relationTableAlias)
  // 						: field
  // 				),
  // 				sql`, `,
  // 			)
  // 		})) over (partition by ${sql.join(distinct.on, sql`, `)}) end`.as(selectedRelationTsKey);
  // 		const isLateralJoin = is(builtRelationJoin.sql, SQL);
  // 		joins.push({
  // 			on: isLateralJoin ? sql`true` : joinOn,
  // 			table: isLateralJoin
  // 				? new Subquery(builtRelationJoin.sql as SQL, {}, relationTableAlias)
  // 				: aliasedTable(builtRelationJoin.sql as PgTable, relationTableAlias),
  // 			alias: relationTableAlias,
  // 			joinType: 'left',
  // 			lateral: isLateralJoin,
  // 		});
  // 		// Build the "from" subquery with the remaining Many relations
  // 		const builtTableFrom = this.buildRelationalQueryWithPK({
  // 			fullSchema,
  // 			schema,
  // 			tableNamesMap,
  // 			table,
  // 			tableConfig,
  // 			queryConfig: {
  // 				...config,
  // 				where: undefined,
  // 				orderBy: undefined,
  // 				limit: undefined,
  // 				offset: undefined,
  // 				with: manyRelations.slice(1).reduce<NonNullable<typeof config['with']>>(
  // 					(result, { tsKey, queryConfig: configValue }) => {
  // 						result[tsKey] = configValue;
  // 						return result;
  // 					},
  // 					{},
  // 				),
  // 			},
  // 			tableAlias,
  // 		});
  // 		selectedRelations.push({
  // 			dbKey: selectedRelationTsKey,
  // 			tsKey: selectedRelationTsKey,
  // 			field: builtRelationSelectionField,
  // 			relationTableTsKey: relationTableTsName,
  // 			isJson: true,
  // 			selection: builtRelationJoin.selection,
  // 		});
  // 		// selection = builtTableFrom.selection.map((item) =>
  // 		// 	is(item.field, SQL.Aliased)
  // 		// 		? { ...item, field: sql`${sql.identifier(tableAlias)}.${sql.identifier(item.field.fieldAlias)}` }
  // 		// 		: item
  // 		// );
  // 		// selectionForBuild = [{
  // 		// 	dbKey: '*',
  // 		// 	tsKey: '*',
  // 		// 	field: sql`${sql.identifier(tableAlias)}.*`,
  // 		// 	selection: [],
  // 		// 	isJson: false,
  // 		// 	relationTableTsKey: undefined,
  // 		// }];
  // 		// const newSelectionItem: (typeof selection)[number] = {
  // 		// 	dbKey: selectedRelationTsKey,
  // 		// 	tsKey: selectedRelationTsKey,
  // 		// 	field,
  // 		// 	relationTableTsKey: relationTableTsName,
  // 		// 	isJson: true,
  // 		// 	selection: builtRelationJoin.selection,
  // 		// };
  // 		// selection.push(newSelectionItem);
  // 		// selectionForBuild.push(newSelectionItem);
  // 		tableFrom = is(builtTableFrom.sql, PgTable)
  // 			? builtTableFrom.sql
  // 			: new Subquery(builtTableFrom.sql, {}, tableAlias);
  // 	}
  // 	if (selectedColumns.length === 0 && selectedRelations.length === 0 && selectedExtras.length === 0) {
  // 		throw new DrizzleError(`No fields selected for table "${tableConfig.tsName}" ("${tableAlias}")`);
  // 	}
  // 	let selection: BuildRelationalQueryResult<PgTable, PgColumn>['selection'];
  // 	function prepareSelectedColumns() {
  // 		return selectedColumns.map((key) => ({
  // 			dbKey: tableConfig.columns[key]!.name,
  // 			tsKey: key,
  // 			field: tableConfig.columns[key] as PgColumn,
  // 			relationTableTsKey: undefined,
  // 			isJson: false,
  // 			selection: [],
  // 		}));
  // 	}
  // 	function prepareSelectedExtras() {
  // 		return selectedExtras.map((item) => ({
  // 			dbKey: item.value.fieldAlias,
  // 			tsKey: item.tsKey,
  // 			field: item.value,
  // 			relationTableTsKey: undefined,
  // 			isJson: false,
  // 			selection: [],
  // 		}));
  // 	}
  // 	if (isRoot) {
  // 		selection = [
  // 			...prepareSelectedColumns(),
  // 			...prepareSelectedExtras(),
  // 		];
  // 	}
  // 	if (hasUserDefinedWhere || orderBy.length > 0) {
  // 		tableFrom = new Subquery(
  // 			this.buildSelectQuery({
  // 				table: is(tableFrom, PgTable) ? aliasedTable(tableFrom, tableAlias) : tableFrom,
  // 				fields: {},
  // 				fieldsFlat: selectionForBuild.map(({ field }) => ({
  // 					path: [],
  // 					field: is(field, Column) ? aliasedTableColumn(field, tableAlias) : field,
  // 				})),
  // 				joins,
  // 				distinct,
  // 			}),
  // 			{},
  // 			tableAlias,
  // 		);
  // 		selectionForBuild = selection.map((item) =>
  // 			is(item.field, SQL.Aliased)
  // 				? { ...item, field: sql`${sql.identifier(tableAlias)}.${sql.identifier(item.field.fieldAlias)}` }
  // 				: item
  // 		);
  // 		joins = [];
  // 		distinct = undefined;
  // 	}
  // 	const result = this.buildSelectQuery({
  // 		table: is(tableFrom, PgTable) ? aliasedTable(tableFrom, tableAlias) : tableFrom,
  // 		fields: {},
  // 		fieldsFlat: selectionForBuild.map(({ field }) => ({
  // 			path: [],
  // 			field: is(field, Column) ? aliasedTableColumn(field, tableAlias) : field,
  // 		})),
  // 		where,
  // 		limit,
  // 		offset,
  // 		joins,
  // 		orderBy,
  // 		distinct,
  // 	});
  // 	return {
  // 		tableTsKey: tableConfig.tsName,
  // 		sql: result,
  // 		selection,
  // 	};
  // }
  buildRelationalQueryWithoutPK({
    fullSchema,
    schema,
    tableNamesMap,
    table,
    tableConfig,
    queryConfig: config,
    tableAlias,
    nestedQueryRelation,
    joinOn
  }) {
    let selection = [];
    let limit, offset, orderBy = [], where;
    const joins = [];
    if (config === true) {
      const selectionEntries = Object.entries(tableConfig.columns);
      selection = selectionEntries.map(([key, value]) => ({
        dbKey: value.name,
        tsKey: key,
        field: aliasedTableColumn(value, tableAlias),
        relationTableTsKey: void 0,
        isJson: false,
        selection: []
      }));
    } else {
      const aliasedColumns = Object.fromEntries(
        Object.entries(tableConfig.columns).map(([key, value]) => [key, aliasedTableColumn(value, tableAlias)])
      );
      if (config.where) {
        const whereSql = typeof config.where === "function" ? config.where(aliasedColumns, getOperators()) : config.where;
        where = whereSql && mapColumnsInSQLToAlias(whereSql, tableAlias);
      }
      const fieldsSelection = [];
      let selectedColumns = [];
      if (config.columns) {
        let isIncludeMode = false;
        for (const [field, value] of Object.entries(config.columns)) {
          if (value === void 0) {
            continue;
          }
          if (field in tableConfig.columns) {
            if (!isIncludeMode && value === true) {
              isIncludeMode = true;
            }
            selectedColumns.push(field);
          }
        }
        if (selectedColumns.length > 0) {
          selectedColumns = isIncludeMode ? selectedColumns.filter((c) => config.columns?.[c] === true) : Object.keys(tableConfig.columns).filter((key) => !selectedColumns.includes(key));
        }
      } else {
        selectedColumns = Object.keys(tableConfig.columns);
      }
      for (const field of selectedColumns) {
        const column = tableConfig.columns[field];
        fieldsSelection.push({ tsKey: field, value: column });
      }
      let selectedRelations = [];
      if (config.with) {
        selectedRelations = Object.entries(config.with).filter((entry) => !!entry[1]).map(([tsKey, queryConfig]) => ({ tsKey, queryConfig, relation: tableConfig.relations[tsKey] }));
      }
      let extras;
      if (config.extras) {
        extras = typeof config.extras === "function" ? config.extras(aliasedColumns, { sql }) : config.extras;
        for (const [tsKey, value] of Object.entries(extras)) {
          fieldsSelection.push({
            tsKey,
            value: mapColumnsInAliasedSQLToAlias(value, tableAlias)
          });
        }
      }
      for (const { tsKey, value } of fieldsSelection) {
        selection.push({
          dbKey: is(value, SQL.Aliased) ? value.fieldAlias : tableConfig.columns[tsKey].name,
          tsKey,
          field: is(value, Column) ? aliasedTableColumn(value, tableAlias) : value,
          relationTableTsKey: void 0,
          isJson: false,
          selection: []
        });
      }
      let orderByOrig = typeof config.orderBy === "function" ? config.orderBy(aliasedColumns, getOrderByOperators()) : config.orderBy ?? [];
      if (!Array.isArray(orderByOrig)) {
        orderByOrig = [orderByOrig];
      }
      orderBy = orderByOrig.map((orderByValue) => {
        if (is(orderByValue, Column)) {
          return aliasedTableColumn(orderByValue, tableAlias);
        }
        return mapColumnsInSQLToAlias(orderByValue, tableAlias);
      });
      limit = config.limit;
      offset = config.offset;
      for (const {
        tsKey: selectedRelationTsKey,
        queryConfig: selectedRelationConfigValue,
        relation
      } of selectedRelations) {
        const normalizedRelation = normalizeRelation(schema, tableNamesMap, relation);
        const relationTableName = getTableUniqueName(relation.referencedTable);
        const relationTableTsName = tableNamesMap[relationTableName];
        const relationTableAlias = `${tableAlias}_${selectedRelationTsKey}`;
        const joinOn2 = and(
          ...normalizedRelation.fields.map(
            (field2, i) => eq(
              aliasedTableColumn(normalizedRelation.references[i], relationTableAlias),
              aliasedTableColumn(field2, tableAlias)
            )
          )
        );
        const builtRelation = this.buildRelationalQueryWithoutPK({
          fullSchema,
          schema,
          tableNamesMap,
          table: fullSchema[relationTableTsName],
          tableConfig: schema[relationTableTsName],
          queryConfig: is(relation, One) ? selectedRelationConfigValue === true ? { limit: 1 } : { ...selectedRelationConfigValue, limit: 1 } : selectedRelationConfigValue,
          tableAlias: relationTableAlias,
          joinOn: joinOn2,
          nestedQueryRelation: relation
        });
        const field = sql`${sql.identifier(relationTableAlias)}.${sql.identifier("data")}`.as(selectedRelationTsKey);
        joins.push({
          on: sql`true`,
          table: new Subquery(builtRelation.sql, {}, relationTableAlias),
          alias: relationTableAlias,
          joinType: "left",
          lateral: true
        });
        selection.push({
          dbKey: selectedRelationTsKey,
          tsKey: selectedRelationTsKey,
          field,
          relationTableTsKey: relationTableTsName,
          isJson: true,
          selection: builtRelation.selection
        });
      }
    }
    if (selection.length === 0) {
      throw new DrizzleError({ message: `No fields selected for table "${tableConfig.tsName}" ("${tableAlias}")` });
    }
    let result;
    where = and(joinOn, where);
    if (nestedQueryRelation) {
      let field = sql`json_build_array(${sql.join(
        selection.map(
          ({ field: field2, tsKey, isJson }) => isJson ? sql`${sql.identifier(`${tableAlias}_${tsKey}`)}.${sql.identifier("data")}` : is(field2, SQL.Aliased) ? field2.sql : field2
        ),
        sql`, `
      )})`;
      if (is(nestedQueryRelation, Many)) {
        field = sql`coalesce(json_agg(${field}${orderBy.length > 0 ? sql` order by ${sql.join(orderBy, sql`, `)}` : void 0}), '[]'::json)`;
      }
      const nestedSelection = [{
        dbKey: "data",
        tsKey: "data",
        field: field.as("data"),
        isJson: true,
        relationTableTsKey: tableConfig.tsName,
        selection
      }];
      const needsSubquery = limit !== void 0 || offset !== void 0 || orderBy.length > 0;
      if (needsSubquery) {
        result = this.buildSelectQuery({
          table: aliasedTable(table, tableAlias),
          fields: {},
          fieldsFlat: [{
            path: [],
            field: sql.raw("*")
          }],
          where,
          limit,
          offset,
          orderBy,
          setOperators: []
        });
        where = void 0;
        limit = void 0;
        offset = void 0;
        orderBy = [];
      } else {
        result = aliasedTable(table, tableAlias);
      }
      result = this.buildSelectQuery({
        table: is(result, PgTable) ? result : new Subquery(result, {}, tableAlias),
        fields: {},
        fieldsFlat: nestedSelection.map(({ field: field2 }) => ({
          path: [],
          field: is(field2, Column) ? aliasedTableColumn(field2, tableAlias) : field2
        })),
        joins,
        where,
        limit,
        offset,
        orderBy,
        setOperators: []
      });
    } else {
      result = this.buildSelectQuery({
        table: aliasedTable(table, tableAlias),
        fields: {},
        fieldsFlat: selection.map(({ field }) => ({
          path: [],
          field: is(field, Column) ? aliasedTableColumn(field, tableAlias) : field
        })),
        joins,
        where,
        limit,
        offset,
        orderBy,
        setOperators: []
      });
    }
    return {
      tableTsKey: tableConfig.tsName,
      sql: result,
      selection
    };
  }
};
__publicField(PgDialect, _a134, "PgDialect");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/query-builders/query-builder.js
var _a135;
_a135 = entityKind;
var TypedQueryBuilder = class {
  /** @internal */
  getSelectedFields() {
    return this._.selectedFields;
  }
};
__publicField(TypedQueryBuilder, _a135, "TypedQueryBuilder");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/select.js
var _a136;
_a136 = entityKind;
var PgSelectBuilder = class {
  constructor(config) {
    __publicField(this, "fields");
    __publicField(this, "session");
    __publicField(this, "dialect");
    __publicField(this, "withList", []);
    __publicField(this, "distinct");
    __publicField(this, "authToken");
    this.fields = config.fields;
    this.session = config.session;
    this.dialect = config.dialect;
    if (config.withList) {
      this.withList = config.withList;
    }
    this.distinct = config.distinct;
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  /**
   * Specify the table, subquery, or other target that you're
   * building a select query against.
   *
   * {@link https://www.postgresql.org/docs/current/sql-select.html#SQL-FROM | Postgres from documentation}
   */
  from(source) {
    const isPartialSelect = !!this.fields;
    const src = source;
    let fields;
    if (this.fields) {
      fields = this.fields;
    } else if (is(src, Subquery)) {
      fields = Object.fromEntries(
        Object.keys(src._.selectedFields).map((key) => [key, src[key]])
      );
    } else if (is(src, PgViewBase)) {
      fields = src[ViewBaseConfig].selectedFields;
    } else if (is(src, SQL)) {
      fields = {};
    } else {
      fields = getTableColumns(src);
    }
    return new PgSelectBase({
      table: src,
      fields,
      isPartialSelect,
      session: this.session,
      dialect: this.dialect,
      withList: this.withList,
      distinct: this.distinct
    }).setToken(this.authToken);
  }
};
__publicField(PgSelectBuilder, _a136, "PgSelectBuilder");
var _a137, _b104;
var PgSelectQueryBuilderBase = class extends (_b104 = TypedQueryBuilder, _a137 = entityKind, _b104) {
  constructor({ table, fields, isPartialSelect, session, dialect, withList, distinct }) {
    super();
    __publicField(this, "_");
    __publicField(this, "config");
    __publicField(this, "joinsNotNullableMap");
    __publicField(this, "tableName");
    __publicField(this, "isPartialSelect");
    __publicField(this, "session");
    __publicField(this, "dialect");
    __publicField(this, "cacheConfig");
    __publicField(this, "usedTables", /* @__PURE__ */ new Set());
    /**
     * Executes a `left join` operation by adding another table to the current query.
     *
     * Calling this method associates each row of the table with the corresponding row from the joined table, if a match is found. If no matching row exists, it sets all columns of the joined table to null.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#left-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User; pets: Pet | null; }[] = await db.select()
     *   .from(users)
     *   .leftJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number; petId: number | null; }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .leftJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "leftJoin", this.createJoin("left", false));
    /**
     * Executes a `left join lateral` operation by adding subquery to the current query.
     *
     * A `lateral` join allows the right-hand expression to refer to columns from the left-hand side.
     *
     * Calling this method associates each row of the table with the corresponding row from the joined table, if a match is found. If no matching row exists, it sets all columns of the joined table to null.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#left-join-lateral}
     *
     * @param table the subquery to join.
     * @param on the `on` clause.
     */
    __publicField(this, "leftJoinLateral", this.createJoin("left", true));
    /**
     * Executes a `right join` operation by adding another table to the current query.
     *
     * Calling this method associates each row of the joined table with the corresponding row from the main table, if a match is found. If no matching row exists, it sets all columns of the main table to null.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#right-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User | null; pets: Pet; }[] = await db.select()
     *   .from(users)
     *   .rightJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number | null; petId: number; }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .rightJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "rightJoin", this.createJoin("right", false));
    /**
     * Executes an `inner join` operation, creating a new table by combining rows from two tables that have matching values.
     *
     * Calling this method retrieves rows that have corresponding entries in both joined tables. Rows without matching entries in either table are excluded, resulting in a table that includes only matching pairs.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#inner-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User; pets: Pet; }[] = await db.select()
     *   .from(users)
     *   .innerJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number; petId: number; }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .innerJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "innerJoin", this.createJoin("inner", false));
    /**
     * Executes an `inner join lateral` operation, creating a new table by combining rows from two queries that have matching values.
     *
     * A `lateral` join allows the right-hand expression to refer to columns from the left-hand side.
     *
     * Calling this method retrieves rows that have corresponding entries in both joined tables. Rows without matching entries in either table are excluded, resulting in a table that includes only matching pairs.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#inner-join-lateral}
     *
     * @param table the subquery to join.
     * @param on the `on` clause.
     */
    __publicField(this, "innerJoinLateral", this.createJoin("inner", true));
    /**
     * Executes a `full join` operation by combining rows from two tables into a new table.
     *
     * Calling this method retrieves all rows from both main and joined tables, merging rows with matching values and filling in `null` for non-matching columns.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#full-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User | null; pets: Pet | null; }[] = await db.select()
     *   .from(users)
     *   .fullJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number | null; petId: number | null; }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .fullJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "fullJoin", this.createJoin("full", false));
    /**
     * Executes a `cross join` operation by combining rows from two tables into a new table.
     *
     * Calling this method retrieves all rows from both main and joined tables, merging all rows from each table.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#cross-join}
     *
     * @param table the table to join.
     *
     * @example
     *
     * ```ts
     * // Select all users, each user with every pet
     * const usersWithPets: { user: User; pets: Pet; }[] = await db.select()
     *   .from(users)
     *   .crossJoin(pets)
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number; petId: number; }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .crossJoin(pets)
     * ```
     */
    __publicField(this, "crossJoin", this.createJoin("cross", false));
    /**
     * Executes a `cross join lateral` operation by combining rows from two queries into a new table.
     *
     * A `lateral` join allows the right-hand expression to refer to columns from the left-hand side.
     *
     * Calling this method retrieves all rows from both main and joined queries, merging all rows from each query.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#cross-join-lateral}
     *
     * @param table the query to join.
     */
    __publicField(this, "crossJoinLateral", this.createJoin("cross", true));
    /**
     * Adds `union` set operator to the query.
     *
     * Calling this method will combine the result sets of the `select` statements and remove any duplicate rows that appear across them.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#union}
     *
     * @example
     *
     * ```ts
     * // Select all unique names from customers and users tables
     * await db.select({ name: users.name })
     *   .from(users)
     *   .union(
     *     db.select({ name: customers.name }).from(customers)
     *   );
     * // or
     * import { union } from 'drizzle-orm/pg-core'
     *
     * await union(
     *   db.select({ name: users.name }).from(users),
     *   db.select({ name: customers.name }).from(customers)
     * );
     * ```
     */
    __publicField(this, "union", this.createSetOperator("union", false));
    /**
     * Adds `union all` set operator to the query.
     *
     * Calling this method will combine the result-set of the `select` statements and keep all duplicate rows that appear across them.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#union-all}
     *
     * @example
     *
     * ```ts
     * // Select all transaction ids from both online and in-store sales
     * await db.select({ transaction: onlineSales.transactionId })
     *   .from(onlineSales)
     *   .unionAll(
     *     db.select({ transaction: inStoreSales.transactionId }).from(inStoreSales)
     *   );
     * // or
     * import { unionAll } from 'drizzle-orm/pg-core'
     *
     * await unionAll(
     *   db.select({ transaction: onlineSales.transactionId }).from(onlineSales),
     *   db.select({ transaction: inStoreSales.transactionId }).from(inStoreSales)
     * );
     * ```
     */
    __publicField(this, "unionAll", this.createSetOperator("union", true));
    /**
     * Adds `intersect` set operator to the query.
     *
     * Calling this method will retain only the rows that are present in both result sets and eliminate duplicates.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#intersect}
     *
     * @example
     *
     * ```ts
     * // Select course names that are offered in both departments A and B
     * await db.select({ courseName: depA.courseName })
     *   .from(depA)
     *   .intersect(
     *     db.select({ courseName: depB.courseName }).from(depB)
     *   );
     * // or
     * import { intersect } from 'drizzle-orm/pg-core'
     *
     * await intersect(
     *   db.select({ courseName: depA.courseName }).from(depA),
     *   db.select({ courseName: depB.courseName }).from(depB)
     * );
     * ```
     */
    __publicField(this, "intersect", this.createSetOperator("intersect", false));
    /**
     * Adds `intersect all` set operator to the query.
     *
     * Calling this method will retain only the rows that are present in both result sets including all duplicates.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#intersect-all}
     *
     * @example
     *
     * ```ts
     * // Select all products and quantities that are ordered by both regular and VIP customers
     * await db.select({
     *   productId: regularCustomerOrders.productId,
     *   quantityOrdered: regularCustomerOrders.quantityOrdered
     * })
     * .from(regularCustomerOrders)
     * .intersectAll(
     *   db.select({
     *     productId: vipCustomerOrders.productId,
     *     quantityOrdered: vipCustomerOrders.quantityOrdered
     *   })
     *   .from(vipCustomerOrders)
     * );
     * // or
     * import { intersectAll } from 'drizzle-orm/pg-core'
     *
     * await intersectAll(
     *   db.select({
     *     productId: regularCustomerOrders.productId,
     *     quantityOrdered: regularCustomerOrders.quantityOrdered
     *   })
     *   .from(regularCustomerOrders),
     *   db.select({
     *     productId: vipCustomerOrders.productId,
     *     quantityOrdered: vipCustomerOrders.quantityOrdered
     *   })
     *   .from(vipCustomerOrders)
     * );
     * ```
     */
    __publicField(this, "intersectAll", this.createSetOperator("intersect", true));
    /**
     * Adds `except` set operator to the query.
     *
     * Calling this method will retrieve all unique rows from the left query, except for the rows that are present in the result set of the right query.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#except}
     *
     * @example
     *
     * ```ts
     * // Select all courses offered in department A but not in department B
     * await db.select({ courseName: depA.courseName })
     *   .from(depA)
     *   .except(
     *     db.select({ courseName: depB.courseName }).from(depB)
     *   );
     * // or
     * import { except } from 'drizzle-orm/pg-core'
     *
     * await except(
     *   db.select({ courseName: depA.courseName }).from(depA),
     *   db.select({ courseName: depB.courseName }).from(depB)
     * );
     * ```
     */
    __publicField(this, "except", this.createSetOperator("except", false));
    /**
     * Adds `except all` set operator to the query.
     *
     * Calling this method will retrieve all rows from the left query, except for the rows that are present in the result set of the right query.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#except-all}
     *
     * @example
     *
     * ```ts
     * // Select all products that are ordered by regular customers but not by VIP customers
     * await db.select({
     *   productId: regularCustomerOrders.productId,
     *   quantityOrdered: regularCustomerOrders.quantityOrdered,
     * })
     * .from(regularCustomerOrders)
     * .exceptAll(
     *   db.select({
     *     productId: vipCustomerOrders.productId,
     *     quantityOrdered: vipCustomerOrders.quantityOrdered,
     *   })
     *   .from(vipCustomerOrders)
     * );
     * // or
     * import { exceptAll } from 'drizzle-orm/pg-core'
     *
     * await exceptAll(
     *   db.select({
     *     productId: regularCustomerOrders.productId,
     *     quantityOrdered: regularCustomerOrders.quantityOrdered
     *   })
     *   .from(regularCustomerOrders),
     *   db.select({
     *     productId: vipCustomerOrders.productId,
     *     quantityOrdered: vipCustomerOrders.quantityOrdered
     *   })
     *   .from(vipCustomerOrders)
     * );
     * ```
     */
    __publicField(this, "exceptAll", this.createSetOperator("except", true));
    this.config = {
      withList,
      table,
      fields: { ...fields },
      distinct,
      setOperators: []
    };
    this.isPartialSelect = isPartialSelect;
    this.session = session;
    this.dialect = dialect;
    this._ = {
      selectedFields: fields,
      config: this.config
    };
    this.tableName = getTableLikeName(table);
    this.joinsNotNullableMap = typeof this.tableName === "string" ? { [this.tableName]: true } : {};
    for (const item of extractUsedTable(table)) this.usedTables.add(item);
  }
  /** @internal */
  getUsedTables() {
    return [...this.usedTables];
  }
  createJoin(joinType, lateral) {
    return (table, on) => {
      const baseTableName = this.tableName;
      const tableName = getTableLikeName(table);
      for (const item of extractUsedTable(table)) this.usedTables.add(item);
      if (typeof tableName === "string" && this.config.joins?.some((join) => join.alias === tableName)) {
        throw new Error(`Alias "${tableName}" is already used in this query`);
      }
      if (!this.isPartialSelect) {
        if (Object.keys(this.joinsNotNullableMap).length === 1 && typeof baseTableName === "string") {
          this.config.fields = {
            [baseTableName]: this.config.fields
          };
        }
        if (typeof tableName === "string" && !is(table, SQL)) {
          const selection = is(table, Subquery) ? table._.selectedFields : is(table, View) ? table[ViewBaseConfig].selectedFields : table[Table.Symbol.Columns];
          this.config.fields[tableName] = selection;
        }
      }
      if (typeof on === "function") {
        on = on(
          new Proxy(
            this.config.fields,
            new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
          )
        );
      }
      if (!this.config.joins) {
        this.config.joins = [];
      }
      this.config.joins.push({ on, table, joinType, alias: tableName, lateral });
      if (typeof tableName === "string") {
        switch (joinType) {
          case "left": {
            this.joinsNotNullableMap[tableName] = false;
            break;
          }
          case "right": {
            this.joinsNotNullableMap = Object.fromEntries(
              Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false])
            );
            this.joinsNotNullableMap[tableName] = true;
            break;
          }
          case "cross":
          case "inner": {
            this.joinsNotNullableMap[tableName] = true;
            break;
          }
          case "full": {
            this.joinsNotNullableMap = Object.fromEntries(
              Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false])
            );
            this.joinsNotNullableMap[tableName] = false;
            break;
          }
        }
      }
      return this;
    };
  }
  createSetOperator(type, isAll) {
    return (rightSelection) => {
      const rightSelect = typeof rightSelection === "function" ? rightSelection(getPgSetOperators()) : rightSelection;
      if (!haveSameKeys(this.getSelectedFields(), rightSelect.getSelectedFields())) {
        throw new Error(
          "Set operator error (union / intersect / except): selected fields are not the same or are in a different order"
        );
      }
      this.config.setOperators.push({ type, isAll, rightSelect });
      return this;
    };
  }
  /** @internal */
  addSetOperators(setOperators) {
    this.config.setOperators.push(...setOperators);
    return this;
  }
  /**
   * Adds a `where` clause to the query.
   *
   * Calling this method will select only those rows that fulfill a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#filtering}
   *
   * @param where the `where` clause.
   *
   * @example
   * You can use conditional operators and `sql function` to filter the rows to be selected.
   *
   * ```ts
   * // Select all cars with green color
   * await db.select().from(cars).where(eq(cars.color, 'green'));
   * // or
   * await db.select().from(cars).where(sql`${cars.color} = 'green'`)
   * ```
   *
   * You can logically combine conditional operators with `and()` and `or()` operators:
   *
   * ```ts
   * // Select all BMW cars with a green color
   * await db.select().from(cars).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
   *
   * // Select all cars with the green or blue color
   * await db.select().from(cars).where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
   * ```
   */
  where(where) {
    if (typeof where === "function") {
      where = where(
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
        )
      );
    }
    this.config.where = where;
    return this;
  }
  /**
   * Adds a `having` clause to the query.
   *
   * Calling this method will select only those rows that fulfill a specified condition. It is typically used with aggregate functions to filter the aggregated data based on a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#aggregations}
   *
   * @param having the `having` clause.
   *
   * @example
   *
   * ```ts
   * // Select all brands with more than one car
   * await db.select({
   * 	brand: cars.brand,
   * 	count: sql<number>`cast(count(${cars.id}) as int)`,
   * })
   *   .from(cars)
   *   .groupBy(cars.brand)
   *   .having(({ count }) => gt(count, 1));
   * ```
   */
  having(having) {
    if (typeof having === "function") {
      having = having(
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
        )
      );
    }
    this.config.having = having;
    return this;
  }
  groupBy(...columns) {
    if (typeof columns[0] === "function") {
      const groupBy = columns[0](
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "alias", sqlBehavior: "sql" })
        )
      );
      this.config.groupBy = Array.isArray(groupBy) ? groupBy : [groupBy];
    } else {
      this.config.groupBy = columns;
    }
    return this;
  }
  orderBy(...columns) {
    if (typeof columns[0] === "function") {
      const orderBy = columns[0](
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "alias", sqlBehavior: "sql" })
        )
      );
      const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];
      if (this.config.setOperators.length > 0) {
        this.config.setOperators.at(-1).orderBy = orderByArray;
      } else {
        this.config.orderBy = orderByArray;
      }
    } else {
      const orderByArray = columns;
      if (this.config.setOperators.length > 0) {
        this.config.setOperators.at(-1).orderBy = orderByArray;
      } else {
        this.config.orderBy = orderByArray;
      }
    }
    return this;
  }
  /**
   * Adds a `limit` clause to the query.
   *
   * Calling this method will set the maximum number of rows that will be returned by this query.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#limit--offset}
   *
   * @param limit the `limit` clause.
   *
   * @example
   *
   * ```ts
   * // Get the first 10 people from this query.
   * await db.select().from(people).limit(10);
   * ```
   */
  limit(limit) {
    if (this.config.setOperators.length > 0) {
      this.config.setOperators.at(-1).limit = limit;
    } else {
      this.config.limit = limit;
    }
    return this;
  }
  /**
   * Adds an `offset` clause to the query.
   *
   * Calling this method will skip a number of rows when returning results from this query.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#limit--offset}
   *
   * @param offset the `offset` clause.
   *
   * @example
   *
   * ```ts
   * // Get the 10th-20th people from this query.
   * await db.select().from(people).offset(10).limit(10);
   * ```
   */
  offset(offset) {
    if (this.config.setOperators.length > 0) {
      this.config.setOperators.at(-1).offset = offset;
    } else {
      this.config.offset = offset;
    }
    return this;
  }
  /**
   * Adds a `for` clause to the query.
   *
   * Calling this method will specify a lock strength for this query that controls how strictly it acquires exclusive access to the rows being queried.
   *
   * See docs: {@link https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE}
   *
   * @param strength the lock strength.
   * @param config the lock configuration.
   */
  for(strength, config = {}) {
    this.config.lockingClause = { strength, config };
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildSelectQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  as(alias) {
    const usedTables = [];
    usedTables.push(...extractUsedTable(this.config.table));
    if (this.config.joins) {
      for (const it of this.config.joins) usedTables.push(...extractUsedTable(it.table));
    }
    return new Proxy(
      new Subquery(this.getSQL(), this.config.fields, alias, false, [...new Set(usedTables)]),
      new SelectionProxyHandler({ alias, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
    );
  }
  /** @internal */
  getSelectedFields() {
    return new Proxy(
      this.config.fields,
      new SelectionProxyHandler({ alias: this.tableName, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
    );
  }
  $dynamic() {
    return this;
  }
  $withCache(config) {
    this.cacheConfig = config === void 0 ? { config: {}, enable: true, autoInvalidate: true } : config === false ? { enable: false } : { enable: true, autoInvalidate: true, ...config };
    return this;
  }
};
__publicField(PgSelectQueryBuilderBase, _a137, "PgSelectQueryBuilder");
var _a138, _b105;
var PgSelectBase = class extends (_b105 = PgSelectQueryBuilderBase, _a138 = entityKind, _b105) {
  constructor() {
    super(...arguments);
    __publicField(this, "authToken");
    __publicField(this, "execute", (placeholderValues) => {
      return tracer.startActiveSpan("drizzle.operation", () => {
        return this._prepare().execute(placeholderValues, this.authToken);
      });
    });
  }
  /** @internal */
  _prepare(name) {
    const { session, config, dialect, joinsNotNullableMap, authToken, cacheConfig, usedTables } = this;
    if (!session) {
      throw new Error("Cannot execute a query on a query builder. Please use a database instance instead.");
    }
    const { fields } = config;
    return tracer.startActiveSpan("drizzle.prepareQuery", () => {
      const fieldsList = orderSelectedFields(fields);
      const query = session.prepareQuery(dialect.sqlToQuery(this.getSQL()), fieldsList, name, true, void 0, {
        type: "select",
        tables: [...usedTables]
      }, cacheConfig);
      query.joinsNotNullableMap = joinsNotNullableMap;
      return query.setToken(authToken);
    });
  }
  /**
   * Create a prepared statement for this query. This allows
   * the database to remember this query for the given session
   * and call it by name, rather than specifying the full query.
   *
   * {@link https://www.postgresql.org/docs/current/sql-prepare.html | Postgres prepare documentation}
   */
  prepare(name) {
    return this._prepare(name);
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
};
__publicField(PgSelectBase, _a138, "PgSelect");
applyMixins(PgSelectBase, [QueryPromise]);
function createSetOperator(type, isAll) {
  return (leftSelect, rightSelect, ...restSelects) => {
    const setOperators = [rightSelect, ...restSelects].map((select) => ({
      type,
      isAll,
      rightSelect: select
    }));
    for (const setOperator of setOperators) {
      if (!haveSameKeys(leftSelect.getSelectedFields(), setOperator.rightSelect.getSelectedFields())) {
        throw new Error(
          "Set operator error (union / intersect / except): selected fields are not the same or are in a different order"
        );
      }
    }
    return leftSelect.addSetOperators(setOperators);
  };
}
var getPgSetOperators = () => ({
  union,
  unionAll,
  intersect,
  intersectAll,
  except,
  exceptAll
});
var union = createSetOperator("union", false);
var unionAll = createSetOperator("union", true);
var intersect = createSetOperator("intersect", false);
var intersectAll = createSetOperator("intersect", true);
var except = createSetOperator("except", false);
var exceptAll = createSetOperator("except", true);

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/query-builder.js
var _a139;
_a139 = entityKind;
var QueryBuilder = class {
  constructor(dialect) {
    __publicField(this, "dialect");
    __publicField(this, "dialectConfig");
    __publicField(this, "$with", (alias, selection) => {
      const queryBuilder = this;
      const as = (qb) => {
        if (typeof qb === "function") {
          qb = qb(queryBuilder);
        }
        return new Proxy(
          new WithSubquery(
            qb.getSQL(),
            selection ?? ("getSelectedFields" in qb ? qb.getSelectedFields() ?? {} : {}),
            alias,
            true
          ),
          new SelectionProxyHandler({ alias, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
        );
      };
      return { as };
    });
    this.dialect = is(dialect, PgDialect) ? dialect : void 0;
    this.dialectConfig = is(dialect, PgDialect) ? void 0 : dialect;
  }
  with(...queries) {
    const self = this;
    function select(fields) {
      return new PgSelectBuilder({
        fields: fields ?? void 0,
        session: void 0,
        dialect: self.getDialect(),
        withList: queries
      });
    }
    function selectDistinct(fields) {
      return new PgSelectBuilder({
        fields: fields ?? void 0,
        session: void 0,
        dialect: self.getDialect(),
        distinct: true
      });
    }
    function selectDistinctOn(on, fields) {
      return new PgSelectBuilder({
        fields: fields ?? void 0,
        session: void 0,
        dialect: self.getDialect(),
        distinct: { on }
      });
    }
    return { select, selectDistinct, selectDistinctOn };
  }
  select(fields) {
    return new PgSelectBuilder({
      fields: fields ?? void 0,
      session: void 0,
      dialect: this.getDialect()
    });
  }
  selectDistinct(fields) {
    return new PgSelectBuilder({
      fields: fields ?? void 0,
      session: void 0,
      dialect: this.getDialect(),
      distinct: true
    });
  }
  selectDistinctOn(on, fields) {
    return new PgSelectBuilder({
      fields: fields ?? void 0,
      session: void 0,
      dialect: this.getDialect(),
      distinct: { on }
    });
  }
  // Lazy load dialect to avoid circular dependency
  getDialect() {
    if (!this.dialect) {
      this.dialect = new PgDialect(this.dialectConfig);
    }
    return this.dialect;
  }
};
__publicField(QueryBuilder, _a139, "PgQueryBuilder");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/utils.js
function extractUsedTable(table) {
  if (is(table, PgTable)) {
    return [table[Schema] ? `${table[Schema]}.${table[Table.Symbol.BaseName]}` : table[Table.Symbol.BaseName]];
  }
  if (is(table, Subquery)) {
    return table._.usedTables ?? [];
  }
  if (is(table, SQL)) {
    return table.usedTables ?? [];
  }
  return [];
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/delete.js
var _a140, _b106;
var PgDeleteBase = class extends (_b106 = QueryPromise, _a140 = entityKind, _b106) {
  constructor(table, session, dialect, withList) {
    super();
    __publicField(this, "config");
    __publicField(this, "cacheConfig");
    __publicField(this, "authToken");
    __publicField(this, "execute", (placeholderValues) => {
      return tracer.startActiveSpan("drizzle.operation", () => {
        return this._prepare().execute(placeholderValues, this.authToken);
      });
    });
    this.session = session;
    this.dialect = dialect;
    this.config = { table, withList };
  }
  /**
   * Adds a `where` clause to the query.
   *
   * Calling this method will delete only those rows that fulfill a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/delete}
   *
   * @param where the `where` clause.
   *
   * @example
   * You can use conditional operators and `sql function` to filter the rows to be deleted.
   *
   * ```ts
   * // Delete all cars with green color
   * await db.delete(cars).where(eq(cars.color, 'green'));
   * // or
   * await db.delete(cars).where(sql`${cars.color} = 'green'`)
   * ```
   *
   * You can logically combine conditional operators with `and()` and `or()` operators:
   *
   * ```ts
   * // Delete all BMW cars with a green color
   * await db.delete(cars).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
   *
   * // Delete all cars with the green or blue color
   * await db.delete(cars).where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
   * ```
   */
  where(where) {
    this.config.where = where;
    return this;
  }
  returning(fields = this.config.table[Table.Symbol.Columns]) {
    this.config.returningFields = fields;
    this.config.returning = orderSelectedFields(fields);
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildDeleteQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(name) {
    return tracer.startActiveSpan("drizzle.prepareQuery", () => {
      return this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), this.config.returning, name, true, void 0, {
        type: "delete",
        tables: extractUsedTable(this.config.table)
      }, this.cacheConfig);
    });
  }
  prepare(name) {
    return this._prepare(name);
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  /** @internal */
  getSelectedFields() {
    return this.config.returningFields ? new Proxy(
      this.config.returningFields,
      new SelectionProxyHandler({
        alias: getTableName(this.config.table),
        sqlAliasedBehavior: "alias",
        sqlBehavior: "error"
      })
    ) : void 0;
  }
  $dynamic() {
    return this;
  }
};
__publicField(PgDeleteBase, _a140, "PgDelete");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/insert.js
var _a141;
_a141 = entityKind;
var PgInsertBuilder = class {
  constructor(table, session, dialect, withList, overridingSystemValue_) {
    __publicField(this, "authToken");
    this.table = table;
    this.session = session;
    this.dialect = dialect;
    this.withList = withList;
    this.overridingSystemValue_ = overridingSystemValue_;
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  overridingSystemValue() {
    this.overridingSystemValue_ = true;
    return this;
  }
  values(values) {
    values = Array.isArray(values) ? values : [values];
    if (values.length === 0) {
      throw new Error("values() must be called with at least one value");
    }
    const mappedValues = values.map((entry) => {
      const result = {};
      const cols = this.table[Table.Symbol.Columns];
      for (const colKey of Object.keys(entry)) {
        const colValue = entry[colKey];
        result[colKey] = is(colValue, SQL) ? colValue : new Param(colValue, cols[colKey]);
      }
      return result;
    });
    return new PgInsertBase(
      this.table,
      mappedValues,
      this.session,
      this.dialect,
      this.withList,
      false,
      this.overridingSystemValue_
    ).setToken(this.authToken);
  }
  select(selectQuery) {
    const select = typeof selectQuery === "function" ? selectQuery(new QueryBuilder()) : selectQuery;
    if (!is(select, SQL) && !haveSameKeys(this.table[Columns], select._.selectedFields)) {
      throw new Error(
        "Insert select error: selected fields are not the same or are in a different order compared to the table definition"
      );
    }
    return new PgInsertBase(this.table, select, this.session, this.dialect, this.withList, true);
  }
};
__publicField(PgInsertBuilder, _a141, "PgInsertBuilder");
var _a142, _b107;
var PgInsertBase = class extends (_b107 = QueryPromise, _a142 = entityKind, _b107) {
  constructor(table, values, session, dialect, withList, select, overridingSystemValue_) {
    super();
    __publicField(this, "config");
    __publicField(this, "cacheConfig");
    __publicField(this, "authToken");
    __publicField(this, "execute", (placeholderValues) => {
      return tracer.startActiveSpan("drizzle.operation", () => {
        return this._prepare().execute(placeholderValues, this.authToken);
      });
    });
    this.session = session;
    this.dialect = dialect;
    this.config = { table, values, withList, select, overridingSystemValue_ };
  }
  returning(fields = this.config.table[Table.Symbol.Columns]) {
    this.config.returningFields = fields;
    this.config.returning = orderSelectedFields(fields);
    return this;
  }
  /**
   * Adds an `on conflict do nothing` clause to the query.
   *
   * Calling this method simply avoids inserting a row as its alternative action.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert#on-conflict-do-nothing}
   *
   * @param config The `target` and `where` clauses.
   *
   * @example
   * ```ts
   * // Insert one row and cancel the insert if there's a conflict
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoNothing();
   *
   * // Explicitly specify conflict target
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoNothing({ target: cars.id });
   * ```
   */
  onConflictDoNothing(config = {}) {
    if (config.target === void 0) {
      this.config.onConflict = sql`do nothing`;
    } else {
      let targetColumn = "";
      targetColumn = Array.isArray(config.target) ? config.target.map((it) => this.dialect.escapeName(this.dialect.casing.getColumnCasing(it))).join(",") : this.dialect.escapeName(this.dialect.casing.getColumnCasing(config.target));
      const whereSql = config.where ? sql` where ${config.where}` : void 0;
      this.config.onConflict = sql`(${sql.raw(targetColumn)})${whereSql} do nothing`;
    }
    return this;
  }
  /**
   * Adds an `on conflict do update` clause to the query.
   *
   * Calling this method will update the existing row that conflicts with the row proposed for insertion as its alternative action.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert#upserts-and-conflicts}
   *
   * @param config The `target`, `set` and `where` clauses.
   *
   * @example
   * ```ts
   * // Update the row if there's a conflict
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoUpdate({
   *     target: cars.id,
   *     set: { brand: 'Porsche' }
   *   });
   *
   * // Upsert with 'where' clause
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoUpdate({
   *     target: cars.id,
   *     set: { brand: 'newBMW' },
   *     targetWhere: sql`${cars.createdAt} > '2023-01-01'::date`,
   *   });
   * ```
   */
  onConflictDoUpdate(config) {
    if (config.where && (config.targetWhere || config.setWhere)) {
      throw new Error(
        'You cannot use both "where" and "targetWhere"/"setWhere" at the same time - "where" is deprecated, use "targetWhere" or "setWhere" instead.'
      );
    }
    const whereSql = config.where ? sql` where ${config.where}` : void 0;
    const targetWhereSql = config.targetWhere ? sql` where ${config.targetWhere}` : void 0;
    const setWhereSql = config.setWhere ? sql` where ${config.setWhere}` : void 0;
    const setSql = this.dialect.buildUpdateSet(this.config.table, mapUpdateSet(this.config.table, config.set));
    let targetColumn = "";
    targetColumn = Array.isArray(config.target) ? config.target.map((it) => this.dialect.escapeName(this.dialect.casing.getColumnCasing(it))).join(",") : this.dialect.escapeName(this.dialect.casing.getColumnCasing(config.target));
    this.config.onConflict = sql`(${sql.raw(targetColumn)})${targetWhereSql} do update set ${setSql}${whereSql}${setWhereSql}`;
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildInsertQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(name) {
    return tracer.startActiveSpan("drizzle.prepareQuery", () => {
      return this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), this.config.returning, name, true, void 0, {
        type: "insert",
        tables: extractUsedTable(this.config.table)
      }, this.cacheConfig);
    });
  }
  prepare(name) {
    return this._prepare(name);
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  /** @internal */
  getSelectedFields() {
    return this.config.returningFields ? new Proxy(
      this.config.returningFields,
      new SelectionProxyHandler({
        alias: getTableName(this.config.table),
        sqlAliasedBehavior: "alias",
        sqlBehavior: "error"
      })
    ) : void 0;
  }
  $dynamic() {
    return this;
  }
};
__publicField(PgInsertBase, _a142, "PgInsert");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/refresh-materialized-view.js
var _a143, _b108;
var PgRefreshMaterializedView = class extends (_b108 = QueryPromise, _a143 = entityKind, _b108) {
  constructor(view, session, dialect) {
    super();
    __publicField(this, "config");
    __publicField(this, "authToken");
    __publicField(this, "execute", (placeholderValues) => {
      return tracer.startActiveSpan("drizzle.operation", () => {
        return this._prepare().execute(placeholderValues, this.authToken);
      });
    });
    this.session = session;
    this.dialect = dialect;
    this.config = { view };
  }
  concurrently() {
    if (this.config.withNoData !== void 0) {
      throw new Error("Cannot use concurrently and withNoData together");
    }
    this.config.concurrently = true;
    return this;
  }
  withNoData() {
    if (this.config.concurrently !== void 0) {
      throw new Error("Cannot use concurrently and withNoData together");
    }
    this.config.withNoData = true;
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildRefreshMaterializedViewQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(name) {
    return tracer.startActiveSpan("drizzle.prepareQuery", () => {
      return this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), void 0, name, true);
    });
  }
  prepare(name) {
    return this._prepare(name);
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
};
__publicField(PgRefreshMaterializedView, _a143, "PgRefreshMaterializedView");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/update.js
var _a144;
_a144 = entityKind;
var PgUpdateBuilder = class {
  constructor(table, session, dialect, withList) {
    __publicField(this, "authToken");
    this.table = table;
    this.session = session;
    this.dialect = dialect;
    this.withList = withList;
  }
  setToken(token) {
    this.authToken = token;
    return this;
  }
  set(values) {
    return new PgUpdateBase(
      this.table,
      mapUpdateSet(this.table, values),
      this.session,
      this.dialect,
      this.withList
    ).setToken(this.authToken);
  }
};
__publicField(PgUpdateBuilder, _a144, "PgUpdateBuilder");
var _a145, _b109;
var PgUpdateBase = class extends (_b109 = QueryPromise, _a145 = entityKind, _b109) {
  constructor(table, set, session, dialect, withList) {
    super();
    __publicField(this, "config");
    __publicField(this, "tableName");
    __publicField(this, "joinsNotNullableMap");
    __publicField(this, "cacheConfig");
    __publicField(this, "leftJoin", this.createJoin("left"));
    __publicField(this, "rightJoin", this.createJoin("right"));
    __publicField(this, "innerJoin", this.createJoin("inner"));
    __publicField(this, "fullJoin", this.createJoin("full"));
    __publicField(this, "authToken");
    __publicField(this, "execute", (placeholderValues) => {
      return this._prepare().execute(placeholderValues, this.authToken);
    });
    this.session = session;
    this.dialect = dialect;
    this.config = { set, table, withList, joins: [] };
    this.tableName = getTableLikeName(table);
    this.joinsNotNullableMap = typeof this.tableName === "string" ? { [this.tableName]: true } : {};
  }
  from(source) {
    const src = source;
    const tableName = getTableLikeName(src);
    if (typeof tableName === "string") {
      this.joinsNotNullableMap[tableName] = true;
    }
    this.config.from = src;
    return this;
  }
  getTableLikeFields(table) {
    if (is(table, PgTable)) {
      return table[Table.Symbol.Columns];
    } else if (is(table, Subquery)) {
      return table._.selectedFields;
    }
    return table[ViewBaseConfig].selectedFields;
  }
  createJoin(joinType) {
    return (table, on) => {
      const tableName = getTableLikeName(table);
      if (typeof tableName === "string" && this.config.joins.some((join) => join.alias === tableName)) {
        throw new Error(`Alias "${tableName}" is already used in this query`);
      }
      if (typeof on === "function") {
        const from = this.config.from && !is(this.config.from, SQL) ? this.getTableLikeFields(this.config.from) : void 0;
        on = on(
          new Proxy(
            this.config.table[Table.Symbol.Columns],
            new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
          ),
          from && new Proxy(
            from,
            new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
          )
        );
      }
      this.config.joins.push({ on, table, joinType, alias: tableName });
      if (typeof tableName === "string") {
        switch (joinType) {
          case "left": {
            this.joinsNotNullableMap[tableName] = false;
            break;
          }
          case "right": {
            this.joinsNotNullableMap = Object.fromEntries(
              Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false])
            );
            this.joinsNotNullableMap[tableName] = true;
            break;
          }
          case "inner": {
            this.joinsNotNullableMap[tableName] = true;
            break;
          }
          case "full": {
            this.joinsNotNullableMap = Object.fromEntries(
              Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false])
            );
            this.joinsNotNullableMap[tableName] = false;
            break;
          }
        }
      }
      return this;
    };
  }
  /**
   * Adds a 'where' clause to the query.
   *
   * Calling this method will update only those rows that fulfill a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/update}
   *
   * @param where the 'where' clause.
   *
   * @example
   * You can use conditional operators and `sql function` to filter the rows to be updated.
   *
   * ```ts
   * // Update all cars with green color
   * await db.update(cars).set({ color: 'red' })
   *   .where(eq(cars.color, 'green'));
   * // or
   * await db.update(cars).set({ color: 'red' })
   *   .where(sql`${cars.color} = 'green'`)
   * ```
   *
   * You can logically combine conditional operators with `and()` and `or()` operators:
   *
   * ```ts
   * // Update all BMW cars with a green color
   * await db.update(cars).set({ color: 'red' })
   *   .where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
   *
   * // Update all cars with the green or blue color
   * await db.update(cars).set({ color: 'red' })
   *   .where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
   * ```
   */
  where(where) {
    this.config.where = where;
    return this;
  }
  returning(fields) {
    if (!fields) {
      fields = Object.assign({}, this.config.table[Table.Symbol.Columns]);
      if (this.config.from) {
        const tableName = getTableLikeName(this.config.from);
        if (typeof tableName === "string" && this.config.from && !is(this.config.from, SQL)) {
          const fromFields = this.getTableLikeFields(this.config.from);
          fields[tableName] = fromFields;
        }
        for (const join of this.config.joins) {
          const tableName2 = getTableLikeName(join.table);
          if (typeof tableName2 === "string" && !is(join.table, SQL)) {
            const fromFields = this.getTableLikeFields(join.table);
            fields[tableName2] = fromFields;
          }
        }
      }
    }
    this.config.returningFields = fields;
    this.config.returning = orderSelectedFields(fields);
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildUpdateQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(name) {
    const query = this.session.prepareQuery(this.dialect.sqlToQuery(this.getSQL()), this.config.returning, name, true, void 0, {
      type: "insert",
      tables: extractUsedTable(this.config.table)
    }, this.cacheConfig);
    query.joinsNotNullableMap = this.joinsNotNullableMap;
    return query;
  }
  prepare(name) {
    return this._prepare(name);
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  /** @internal */
  getSelectedFields() {
    return this.config.returningFields ? new Proxy(
      this.config.returningFields,
      new SelectionProxyHandler({
        alias: getTableName(this.config.table),
        sqlAliasedBehavior: "alias",
        sqlBehavior: "error"
      })
    ) : void 0;
  }
  $dynamic() {
    return this;
  }
};
__publicField(PgUpdateBase, _a145, "PgUpdate");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/count.js
var _a146, _b110, _c4;
var _PgCountBuilder = class _PgCountBuilder extends (_c4 = SQL, _b110 = entityKind, _a146 = Symbol.toStringTag, _c4) {
  constructor(params) {
    super(_PgCountBuilder.buildEmbeddedCount(params.source, params.filters).queryChunks);
    __publicField(this, "sql");
    __publicField(this, "token");
    __publicField(this, _a146, "PgCountBuilder");
    __publicField(this, "session");
    this.params = params;
    this.mapWith(Number);
    this.session = params.session;
    this.sql = _PgCountBuilder.buildCount(
      params.source,
      params.filters
    );
  }
  static buildEmbeddedCount(source, filters) {
    return sql`(select count(*) from ${source}${sql.raw(" where ").if(filters)}${filters})`;
  }
  static buildCount(source, filters) {
    return sql`select count(*) as count from ${source}${sql.raw(" where ").if(filters)}${filters};`;
  }
  /** @intrnal */
  setToken(token) {
    this.token = token;
    return this;
  }
  then(onfulfilled, onrejected) {
    return Promise.resolve(this.session.count(this.sql, this.token)).then(
      onfulfilled,
      onrejected
    );
  }
  catch(onRejected) {
    return this.then(void 0, onRejected);
  }
  finally(onFinally) {
    return this.then(
      (value) => {
        onFinally?.();
        return value;
      },
      (reason) => {
        onFinally?.();
        throw reason;
      }
    );
  }
};
__publicField(_PgCountBuilder, _b110, "PgCountBuilder");
var PgCountBuilder = _PgCountBuilder;

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/query.js
var _a147;
_a147 = entityKind;
var RelationalQueryBuilder = class {
  constructor(fullSchema, schema, tableNamesMap, table, tableConfig, dialect, session) {
    this.fullSchema = fullSchema;
    this.schema = schema;
    this.tableNamesMap = tableNamesMap;
    this.table = table;
    this.tableConfig = tableConfig;
    this.dialect = dialect;
    this.session = session;
  }
  findMany(config) {
    return new PgRelationalQuery(
      this.fullSchema,
      this.schema,
      this.tableNamesMap,
      this.table,
      this.tableConfig,
      this.dialect,
      this.session,
      config ? config : {},
      "many"
    );
  }
  findFirst(config) {
    return new PgRelationalQuery(
      this.fullSchema,
      this.schema,
      this.tableNamesMap,
      this.table,
      this.tableConfig,
      this.dialect,
      this.session,
      config ? { ...config, limit: 1 } : { limit: 1 },
      "first"
    );
  }
};
__publicField(RelationalQueryBuilder, _a147, "PgRelationalQueryBuilder");
var _a148, _b111;
var PgRelationalQuery = class extends (_b111 = QueryPromise, _a148 = entityKind, _b111) {
  constructor(fullSchema, schema, tableNamesMap, table, tableConfig, dialect, session, config, mode) {
    super();
    __publicField(this, "authToken");
    this.fullSchema = fullSchema;
    this.schema = schema;
    this.tableNamesMap = tableNamesMap;
    this.table = table;
    this.tableConfig = tableConfig;
    this.dialect = dialect;
    this.session = session;
    this.config = config;
    this.mode = mode;
  }
  /** @internal */
  _prepare(name) {
    return tracer.startActiveSpan("drizzle.prepareQuery", () => {
      const { query, builtQuery } = this._toSQL();
      return this.session.prepareQuery(
        builtQuery,
        void 0,
        name,
        true,
        (rawRows, mapColumnValue) => {
          const rows = rawRows.map(
            (row) => mapRelationalRow(this.schema, this.tableConfig, row, query.selection, mapColumnValue)
          );
          if (this.mode === "first") {
            return rows[0];
          }
          return rows;
        }
      );
    });
  }
  prepare(name) {
    return this._prepare(name);
  }
  _getQuery() {
    return this.dialect.buildRelationalQueryWithoutPK({
      fullSchema: this.fullSchema,
      schema: this.schema,
      tableNamesMap: this.tableNamesMap,
      table: this.table,
      tableConfig: this.tableConfig,
      queryConfig: this.config,
      tableAlias: this.tableConfig.tsName
    });
  }
  /** @internal */
  getSQL() {
    return this._getQuery().sql;
  }
  _toSQL() {
    const query = this._getQuery();
    const builtQuery = this.dialect.sqlToQuery(query.sql);
    return { query, builtQuery };
  }
  toSQL() {
    return this._toSQL().builtQuery;
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  execute() {
    return tracer.startActiveSpan("drizzle.operation", () => {
      return this._prepare().execute(void 0, this.authToken);
    });
  }
};
__publicField(PgRelationalQuery, _a148, "PgRelationalQuery");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/query-builders/raw.js
var _a149, _b112;
var PgRaw = class extends (_b112 = QueryPromise, _a149 = entityKind, _b112) {
  constructor(execute, sql2, query, mapBatchResult) {
    super();
    this.execute = execute;
    this.sql = sql2;
    this.query = query;
    this.mapBatchResult = mapBatchResult;
  }
  /** @internal */
  getSQL() {
    return this.sql;
  }
  getQuery() {
    return this.query;
  }
  mapResult(result, isFromBatch) {
    return isFromBatch ? this.mapBatchResult(result) : result;
  }
  _prepare() {
    return this;
  }
  /** @internal */
  isResponseInArrayMode() {
    return false;
  }
};
__publicField(PgRaw, _a149, "PgRaw");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/db.js
var _a150;
_a150 = entityKind;
var PgDatabase = class {
  constructor(dialect, session, schema) {
    __publicField(this, "query");
    /**
     * Creates a subquery that defines a temporary named result set as a CTE.
     *
     * It is useful for breaking down complex queries into simpler parts and for reusing the result set in subsequent parts of the query.
     *
     * See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
     *
     * @param alias The alias for the subquery.
     *
     * Failure to provide an alias will result in a DrizzleTypeError, preventing the subquery from being referenced in other queries.
     *
     * @example
     *
     * ```ts
     * // Create a subquery with alias 'sq' and use it in the select query
     * const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
     *
     * const result = await db.with(sq).select().from(sq);
     * ```
     *
     * To select arbitrary SQL values as fields in a CTE and reference them in other CTEs or in the main query, you need to add aliases to them:
     *
     * ```ts
     * // Select an arbitrary SQL value as a field in a CTE and reference it in the main query
     * const sq = db.$with('sq').as(db.select({
     *   name: sql<string>`upper(${users.name})`.as('name'),
     * })
     * .from(users));
     *
     * const result = await db.with(sq).select({ name: sq.name }).from(sq);
     * ```
     */
    __publicField(this, "$with", (alias, selection) => {
      const self = this;
      const as = (qb) => {
        if (typeof qb === "function") {
          qb = qb(new QueryBuilder(self.dialect));
        }
        return new Proxy(
          new WithSubquery(
            qb.getSQL(),
            selection ?? ("getSelectedFields" in qb ? qb.getSelectedFields() ?? {} : {}),
            alias,
            true
          ),
          new SelectionProxyHandler({ alias, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
        );
      };
      return { as };
    });
    __publicField(this, "$cache");
    __publicField(this, "authToken");
    this.dialect = dialect;
    this.session = session;
    this._ = schema ? {
      schema: schema.schema,
      fullSchema: schema.fullSchema,
      tableNamesMap: schema.tableNamesMap,
      session
    } : {
      schema: void 0,
      fullSchema: {},
      tableNamesMap: {},
      session
    };
    this.query = {};
    if (this._.schema) {
      for (const [tableName, columns] of Object.entries(this._.schema)) {
        this.query[tableName] = new RelationalQueryBuilder(
          schema.fullSchema,
          this._.schema,
          this._.tableNamesMap,
          schema.fullSchema[tableName],
          columns,
          dialect,
          session
        );
      }
    }
    this.$cache = { invalidate: async (_params) => {
    } };
  }
  $count(source, filters) {
    return new PgCountBuilder({ source, filters, session: this.session });
  }
  /**
   * Incorporates a previously defined CTE (using `$with`) into the main query.
   *
   * This method allows the main query to reference a temporary named result set.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
   *
   * @param queries The CTEs to incorporate into the main query.
   *
   * @example
   *
   * ```ts
   * // Define a subquery 'sq' as a CTE using $with
   * const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
   *
   * // Incorporate the CTE 'sq' into the main query and select from it
   * const result = await db.with(sq).select().from(sq);
   * ```
   */
  with(...queries) {
    const self = this;
    function select(fields) {
      return new PgSelectBuilder({
        fields: fields ?? void 0,
        session: self.session,
        dialect: self.dialect,
        withList: queries
      });
    }
    function selectDistinct(fields) {
      return new PgSelectBuilder({
        fields: fields ?? void 0,
        session: self.session,
        dialect: self.dialect,
        withList: queries,
        distinct: true
      });
    }
    function selectDistinctOn(on, fields) {
      return new PgSelectBuilder({
        fields: fields ?? void 0,
        session: self.session,
        dialect: self.dialect,
        withList: queries,
        distinct: { on }
      });
    }
    function update(table) {
      return new PgUpdateBuilder(table, self.session, self.dialect, queries);
    }
    function insert(table) {
      return new PgInsertBuilder(table, self.session, self.dialect, queries);
    }
    function delete_(table) {
      return new PgDeleteBase(table, self.session, self.dialect, queries);
    }
    return { select, selectDistinct, selectDistinctOn, update, insert, delete: delete_ };
  }
  select(fields) {
    return new PgSelectBuilder({
      fields: fields ?? void 0,
      session: this.session,
      dialect: this.dialect
    });
  }
  selectDistinct(fields) {
    return new PgSelectBuilder({
      fields: fields ?? void 0,
      session: this.session,
      dialect: this.dialect,
      distinct: true
    });
  }
  selectDistinctOn(on, fields) {
    return new PgSelectBuilder({
      fields: fields ?? void 0,
      session: this.session,
      dialect: this.dialect,
      distinct: { on }
    });
  }
  /**
   * Creates an update query.
   *
   * Calling this method without `.where()` clause will update all rows in a table. The `.where()` clause specifies which rows should be updated.
   *
   * Use `.set()` method to specify which values to update.
   *
   * See docs: {@link https://orm.drizzle.team/docs/update}
   *
   * @param table The table to update.
   *
   * @example
   *
   * ```ts
   * // Update all rows in the 'cars' table
   * await db.update(cars).set({ color: 'red' });
   *
   * // Update rows with filters and conditions
   * await db.update(cars).set({ color: 'red' }).where(eq(cars.brand, 'BMW'));
   *
   * // Update with returning clause
   * const updatedCar: Car[] = await db.update(cars)
   *   .set({ color: 'red' })
   *   .where(eq(cars.id, 1))
   *   .returning();
   * ```
   */
  update(table) {
    return new PgUpdateBuilder(table, this.session, this.dialect);
  }
  /**
   * Creates an insert query.
   *
   * Calling this method will create new rows in a table. Use `.values()` method to specify which values to insert.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert}
   *
   * @param table The table to insert into.
   *
   * @example
   *
   * ```ts
   * // Insert one row
   * await db.insert(cars).values({ brand: 'BMW' });
   *
   * // Insert multiple rows
   * await db.insert(cars).values([{ brand: 'BMW' }, { brand: 'Porsche' }]);
   *
   * // Insert with returning clause
   * const insertedCar: Car[] = await db.insert(cars)
   *   .values({ brand: 'BMW' })
   *   .returning();
   * ```
   */
  insert(table) {
    return new PgInsertBuilder(table, this.session, this.dialect);
  }
  /**
   * Creates a delete query.
   *
   * Calling this method without `.where()` clause will delete all rows in a table. The `.where()` clause specifies which rows should be deleted.
   *
   * See docs: {@link https://orm.drizzle.team/docs/delete}
   *
   * @param table The table to delete from.
   *
   * @example
   *
   * ```ts
   * // Delete all rows in the 'cars' table
   * await db.delete(cars);
   *
   * // Delete rows with filters and conditions
   * await db.delete(cars).where(eq(cars.color, 'green'));
   *
   * // Delete with returning clause
   * const deletedCar: Car[] = await db.delete(cars)
   *   .where(eq(cars.id, 1))
   *   .returning();
   * ```
   */
  delete(table) {
    return new PgDeleteBase(table, this.session, this.dialect);
  }
  refreshMaterializedView(view) {
    return new PgRefreshMaterializedView(view, this.session, this.dialect);
  }
  execute(query) {
    const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
    const builtQuery = this.dialect.sqlToQuery(sequel);
    const prepared = this.session.prepareQuery(
      builtQuery,
      void 0,
      void 0,
      false
    );
    return new PgRaw(
      () => prepared.execute(void 0, this.authToken),
      sequel,
      builtQuery,
      (result) => prepared.mapResult(result, true)
    );
  }
  transaction(transaction, config) {
    return this.session.transaction(transaction, config);
  }
};
__publicField(PgDatabase, _a150, "PgDatabase");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/cache/core/cache.js
var _a151;
_a151 = entityKind;
var Cache = class {
};
__publicField(Cache, _a151, "Cache");
var _a152, _b113;
var NoopCache = class extends (_b113 = Cache, _a152 = entityKind, _b113) {
  strategy() {
    return "all";
  }
  async get(_key) {
    return void 0;
  }
  async put(_hashedQuery, _response, _tables, _config) {
  }
  async onMutate(_params) {
  }
};
__publicField(NoopCache, _a152, "NoopCache");
async function hashQuery(sql2, params) {
  const dataToHash = `${sql2}-${JSON.stringify(params)}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(dataToHash);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = [...new Uint8Array(hashBuffer)];
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  return hashHex;
}

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pg-core/session.js
var _a153;
_a153 = entityKind;
var PgPreparedQuery = class {
  constructor(query, cache, queryMetadata, cacheConfig) {
    __publicField(this, "authToken");
    /** @internal */
    __publicField(this, "joinsNotNullableMap");
    this.query = query;
    this.cache = cache;
    this.queryMetadata = queryMetadata;
    this.cacheConfig = cacheConfig;
    if (cache && cache.strategy() === "all" && cacheConfig === void 0) {
      this.cacheConfig = { enable: true, autoInvalidate: true };
    }
    if (!this.cacheConfig?.enable) {
      this.cacheConfig = void 0;
    }
  }
  getQuery() {
    return this.query;
  }
  mapResult(response, _isFromBatch) {
    return response;
  }
  /** @internal */
  setToken(token) {
    this.authToken = token;
    return this;
  }
  /** @internal */
  async queryWithCache(queryString, params, query) {
    if (this.cache === void 0 || is(this.cache, NoopCache) || this.queryMetadata === void 0) {
      try {
        return await query();
      } catch (e) {
        throw new DrizzleQueryError(queryString, params, e);
      }
    }
    if (this.cacheConfig && !this.cacheConfig.enable) {
      try {
        return await query();
      } catch (e) {
        throw new DrizzleQueryError(queryString, params, e);
      }
    }
    if ((this.queryMetadata.type === "insert" || this.queryMetadata.type === "update" || this.queryMetadata.type === "delete") && this.queryMetadata.tables.length > 0) {
      try {
        const [res] = await Promise.all([
          query(),
          this.cache.onMutate({ tables: this.queryMetadata.tables })
        ]);
        return res;
      } catch (e) {
        throw new DrizzleQueryError(queryString, params, e);
      }
    }
    if (!this.cacheConfig) {
      try {
        return await query();
      } catch (e) {
        throw new DrizzleQueryError(queryString, params, e);
      }
    }
    if (this.queryMetadata.type === "select") {
      const fromCache = await this.cache.get(
        this.cacheConfig.tag ?? await hashQuery(queryString, params),
        this.queryMetadata.tables,
        this.cacheConfig.tag !== void 0,
        this.cacheConfig.autoInvalidate
      );
      if (fromCache === void 0) {
        let result;
        try {
          result = await query();
        } catch (e) {
          throw new DrizzleQueryError(queryString, params, e);
        }
        await this.cache.put(
          this.cacheConfig.tag ?? await hashQuery(queryString, params),
          result,
          // make sure we send tables that were used in a query only if user wants to invalidate it on each write
          this.cacheConfig.autoInvalidate ? this.queryMetadata.tables : [],
          this.cacheConfig.tag !== void 0,
          this.cacheConfig.config
        );
        return result;
      }
      return fromCache;
    }
    try {
      return await query();
    } catch (e) {
      throw new DrizzleQueryError(queryString, params, e);
    }
  }
};
__publicField(PgPreparedQuery, _a153, "PgPreparedQuery");
var _a154;
_a154 = entityKind;
var PgSession = class {
  constructor(dialect) {
    this.dialect = dialect;
  }
  /** @internal */
  execute(query, token) {
    return tracer.startActiveSpan("drizzle.operation", () => {
      const prepared = tracer.startActiveSpan("drizzle.prepareQuery", () => {
        return this.prepareQuery(
          this.dialect.sqlToQuery(query),
          void 0,
          void 0,
          false
        );
      });
      return prepared.setToken(token).execute(void 0, token);
    });
  }
  all(query) {
    return this.prepareQuery(
      this.dialect.sqlToQuery(query),
      void 0,
      void 0,
      false
    ).all();
  }
  /** @internal */
  async count(sql2, token) {
    const res = await this.execute(sql2, token);
    return Number(
      res[0]["count"]
    );
  }
};
__publicField(PgSession, _a154, "PgSession");
var _a155, _b114;
var PgTransaction = class extends (_b114 = PgDatabase, _a155 = entityKind, _b114) {
  constructor(dialect, session, schema, nestedIndex = 0) {
    super(dialect, session, schema);
    this.schema = schema;
    this.nestedIndex = nestedIndex;
  }
  rollback() {
    throw new TransactionRollbackError();
  }
  /** @internal */
  getTransactionConfigSQL(config) {
    const chunks = [];
    if (config.isolationLevel) {
      chunks.push(`isolation level ${config.isolationLevel}`);
    }
    if (config.accessMode) {
      chunks.push(config.accessMode);
    }
    if (typeof config.deferrable === "boolean") {
      chunks.push(config.deferrable ? "deferrable" : "not deferrable");
    }
    return sql.raw(chunks.join(" "));
  }
  setTransaction(config) {
    return this.session.execute(sql`set transaction ${this.getTransactionConfigSQL(config)}`);
  }
};
__publicField(PgTransaction, _a155, "PgTransaction");

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pglite/session.js
var import_pglite2 = require("@electric-sql/pglite");
var _a156, _b115;
var PglitePreparedQuery = class extends (_b115 = PgPreparedQuery, _a156 = entityKind, _b115) {
  constructor(client2, queryString, params, logger, cache, queryMetadata, cacheConfig, fields, name, _isResponseInArrayMode, customResultMapper) {
    super({ sql: queryString, params }, cache, queryMetadata, cacheConfig);
    __publicField(this, "rawQueryConfig");
    __publicField(this, "queryConfig");
    this.client = client2;
    this.queryString = queryString;
    this.params = params;
    this.logger = logger;
    this.fields = fields;
    this._isResponseInArrayMode = _isResponseInArrayMode;
    this.customResultMapper = customResultMapper;
    this.rawQueryConfig = {
      rowMode: "object",
      parsers: {
        [import_pglite2.types.TIMESTAMP]: (value) => value,
        [import_pglite2.types.TIMESTAMPTZ]: (value) => value,
        [import_pglite2.types.INTERVAL]: (value) => value,
        [import_pglite2.types.DATE]: (value) => value,
        // numeric[]
        [1231]: (value) => value,
        // timestamp[]
        [1115]: (value) => value,
        // timestamp with timezone[]
        [1185]: (value) => value,
        // interval[]
        [1187]: (value) => value,
        // date[]
        [1182]: (value) => value
      }
    };
    this.queryConfig = {
      rowMode: "array",
      parsers: {
        [import_pglite2.types.TIMESTAMP]: (value) => value,
        [import_pglite2.types.TIMESTAMPTZ]: (value) => value,
        [import_pglite2.types.INTERVAL]: (value) => value,
        [import_pglite2.types.DATE]: (value) => value,
        // numeric[]
        [1231]: (value) => value,
        // timestamp[]
        [1115]: (value) => value,
        // timestamp with timezone[]
        [1185]: (value) => value,
        // interval[]
        [1187]: (value) => value,
        // date[]
        [1182]: (value) => value
      }
    };
  }
  async execute(placeholderValues = {}) {
    const params = fillPlaceholders(this.params, placeholderValues);
    this.logger.logQuery(this.queryString, params);
    const { fields, client: client2, queryConfig, joinsNotNullableMap, customResultMapper, queryString, rawQueryConfig } = this;
    if (!fields && !customResultMapper) {
      return this.queryWithCache(queryString, params, async () => {
        return await client2.query(queryString, params, rawQueryConfig);
      });
    }
    const result = await this.queryWithCache(queryString, params, async () => {
      return await client2.query(queryString, params, queryConfig);
    });
    return customResultMapper ? customResultMapper(result.rows) : result.rows.map((row) => mapResultRow(fields, row, joinsNotNullableMap));
  }
  all(placeholderValues = {}) {
    const params = fillPlaceholders(this.params, placeholderValues);
    this.logger.logQuery(this.queryString, params);
    return this.queryWithCache(this.queryString, params, async () => {
      return await this.client.query(this.queryString, params, this.rawQueryConfig);
    }).then((result) => result.rows);
  }
  /** @internal */
  isResponseInArrayMode() {
    return this._isResponseInArrayMode;
  }
};
__publicField(PglitePreparedQuery, _a156, "PglitePreparedQuery");
var _a157, _b116;
var _PgliteSession = class _PgliteSession extends (_b116 = PgSession, _a157 = entityKind, _b116) {
  constructor(client2, dialect, schema, options = {}) {
    super(dialect);
    __publicField(this, "logger");
    __publicField(this, "cache");
    this.client = client2;
    this.schema = schema;
    this.options = options;
    this.logger = options.logger ?? new NoopLogger();
    this.cache = options.cache ?? new NoopCache();
  }
  prepareQuery(query, fields, name, isResponseInArrayMode, customResultMapper, queryMetadata, cacheConfig) {
    return new PglitePreparedQuery(
      this.client,
      query.sql,
      query.params,
      this.logger,
      this.cache,
      queryMetadata,
      cacheConfig,
      fields,
      name,
      isResponseInArrayMode,
      customResultMapper
    );
  }
  async transaction(transaction, config) {
    return this.client.transaction(async (client2) => {
      const session = new _PgliteSession(
        client2,
        this.dialect,
        this.schema,
        this.options
      );
      const tx = new PgliteTransaction(this.dialect, session, this.schema);
      if (config) {
        await tx.setTransaction(config);
      }
      return transaction(tx);
    });
  }
  async count(sql2) {
    const res = await this.execute(sql2);
    return Number(
      res["rows"][0]["count"]
    );
  }
};
__publicField(_PgliteSession, _a157, "PgliteSession");
var PgliteSession = _PgliteSession;
var _a158, _b117;
var _PgliteTransaction = class _PgliteTransaction extends (_b117 = PgTransaction, _a158 = entityKind, _b117) {
  async transaction(transaction) {
    const savepointName = `sp${this.nestedIndex + 1}`;
    const tx = new _PgliteTransaction(
      this.dialect,
      this.session,
      this.schema,
      this.nestedIndex + 1
    );
    await tx.execute(sql.raw(`savepoint ${savepointName}`));
    try {
      const result = await transaction(tx);
      await tx.execute(sql.raw(`release savepoint ${savepointName}`));
      return result;
    } catch (err) {
      await tx.execute(sql.raw(`rollback to savepoint ${savepointName}`));
      throw err;
    }
  }
};
__publicField(_PgliteTransaction, _a158, "PgliteTransaction");
var PgliteTransaction = _PgliteTransaction;

// ../../node_modules/.pnpm/drizzle-orm@0.45.2_@electric-sql+pglite@0.5.4_expo-sqlite@16.0.10_expo@54.0.35_@babel+core@7._u4kbpqv5hvidnepgnq4w2ixcty/node_modules/drizzle-orm/pglite/driver.js
var _a159;
_a159 = entityKind;
var PgliteDriver = class {
  constructor(client2, dialect, options = {}) {
    this.client = client2;
    this.dialect = dialect;
    this.options = options;
  }
  createSession(schema) {
    return new PgliteSession(this.client, this.dialect, schema, {
      logger: this.options.logger,
      cache: this.options.cache
    });
  }
};
__publicField(PgliteDriver, _a159, "PgliteDriver");
var _a160, _b118;
var PgliteDatabase = class extends (_b118 = PgDatabase, _a160 = entityKind, _b118) {
};
__publicField(PgliteDatabase, _a160, "PgliteDatabase");
function construct(client2, config = {}) {
  const dialect = new PgDialect({ casing: config.casing });
  let logger;
  if (config.logger === true) {
    logger = new DefaultLogger();
  } else if (config.logger !== false) {
    logger = config.logger;
  }
  let schema;
  if (config.schema) {
    const tablesConfig = extractTablesRelationalConfig(
      config.schema,
      createTableRelationsHelpers
    );
    schema = {
      fullSchema: config.schema,
      schema: tablesConfig.tables,
      tableNamesMap: tablesConfig.tableNamesMap
    };
  }
  const driver = new PgliteDriver(client2, dialect, { logger, cache: config.cache });
  const session = driver.createSession(schema);
  const db2 = new PgliteDatabase(dialect, session, schema);
  db2.$client = client2;
  db2.$cache = config.cache;
  if (db2.$cache) {
    db2.$cache["invalidate"] = config.cache?.onMutate;
  }
  return db2;
}
function drizzle(...params) {
  if (params[0] === void 0 || typeof params[0] === "string") {
    const instance = new import_pglite3.PGlite(params[0]);
    return construct(instance, params[1]);
  }
  if (isConfig(params[0])) {
    const { connection, client: client2, ...drizzleConfig } = params[0];
    if (client2) return construct(client2, drizzleConfig);
    if (typeof connection === "object") {
      const { dataDir, ...options } = connection;
      const instance2 = new import_pglite3.PGlite(dataDir, options);
      return construct(instance2, drizzleConfig);
    }
    const instance = new import_pglite3.PGlite(connection);
    return construct(instance, drizzleConfig);
  }
  return construct(params[0], params[1]);
}
((drizzle2) => {
  function mock(config) {
    return construct({}, config);
  }
  drizzle2.mock = mock;
})(drizzle || (drizzle = {}));

// ../../packages/database/src/schema/index.ts
var schema_exports = {};
__export(schema_exports, {
  brands: () => brands,
  businesses: () => businesses,
  categories: () => categories,
  customer_ledger: () => customer_ledger,
  customers: () => customers,
  document_formats: () => document_formats,
  document_sequences: () => document_sequences,
  events: () => events,
  expenses: () => expenses,
  goods_receipt_items: () => goods_receipt_items,
  goods_receipts: () => goods_receipts,
  gst_filings: () => gst_filings,
  inventory_transactions: () => inventory_transactions,
  journals: () => journals,
  ledger_accounts: () => ledger_accounts,
  ledger_entries: () => ledger_entries,
  locations: () => locations,
  loyalty_programs: () => loyalty_programs,
  loyalty_transactions: () => loyalty_transactions,
  outbox: () => outbox,
  payments: () => payments,
  permission_grants: () => permission_grants,
  pos_sessions: () => pos_sessions,
  price_lists: () => price_lists,
  product_barcodes: () => product_barcodes,
  product_prices: () => product_prices,
  products: () => products,
  purchase_order_items: () => purchase_order_items,
  purchase_orders: () => purchase_orders,
  sale_items: () => sale_items,
  sales: () => sales,
  snapshots: () => snapshots,
  stock_levels: () => stock_levels,
  stock_movements: () => stock_movements,
  stock_transfers: () => stock_transfers,
  subscriptions: () => subscriptions,
  supplier_ledger: () => supplier_ledger,
  suppliers: () => suppliers,
  tax_rates: () => tax_rates,
  tenant_settings: () => tenant_settings,
  tenants: () => tenants,
  units: () => units,
  users: () => users
});

// ../../packages/database/src/schema/platform/tenants.ts
var tenants = pgTable("tenants", {
  id: uuid("id").primaryKey(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  planTier: varchar("plan_tier", { length: 50 }).notNull().default("STARTER"),
  // STARTER, GROWTH, ENTERPRISE
  status: varchar("status", { length: 50 }).notNull().default("ACTIVE"),
  // ACTIVE, SUSPENDED, ARCHIVED
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});
var businesses = pgTable("businesses", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  name: varchar("name", { length: 255 }).notNull(),
  gstin: varchar("gstin", { length: 15 }),
  stateCode: varchar("state_code", { length: 2 }),
  // Indian state code (e.g. '27')
  address: varchar("address", { length: 500 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/platform/users.ts
var users = pgTable("users", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 150 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("CASHIER"),
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
});

// ../../packages/database/src/schema/platform/permissions.ts
var permission_grants = pgTable("permission_grants", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  permission: varchar("permission", { length: 100 }).notNull(),
  // e.g., 'catalog:products_write'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/platform/subscriptions.ts
var subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  planTier: varchar("plan_tier", { length: 50 }).notNull().default("STARTER"),
  status: varchar("status", { length: 50 }).notNull().default("ACTIVE"),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/platform/settings.ts
var document_sequences = pgTable("document_sequences", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  documentType: varchar("document_type", { length: 50 }).notNull(),
  // e.g. PO, GRN, INV
  nextSequence: integer("next_sequence").notNull().default(1)
});
var document_formats = pgTable("document_formats", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  documentType: varchar("document_type", { length: 50 }).notNull(),
  formatString: varchar("format_string", { length: 100 }).notNull()
  // e.g. PO-{YYYY}-{SEQ:4}
});
var tenant_settings = pgTable("tenant_settings", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id).unique(),
  timezone: varchar("timezone", { length: 100 }).notNull().default("UTC"),
  currencyCode: varchar("currency_code", { length: 3 }).notNull().default("INR"),
  customUnits: jsonb("custom_units").default([]),
  // For custom units scaling
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/catalog/categories.ts
var categories = pgTable("categories", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
});

// ../../packages/database/src/schema/catalog/brands.ts
var brands = pgTable("brands", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
});

// ../../packages/database/src/schema/catalog/units.ts
var units = pgTable("units", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 100 }).notNull(),
  // e.g. "Kilogram"
  abbreviation: varchar("abbreviation", { length: 20 }).notNull(),
  // e.g. "kg"
  precision: integer("precision").notNull().default(0),
  // decimal digits (e.g. 3 for grams)
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
});

// ../../packages/database/src/schema/catalog/products.ts
var tax_rates = pgTable("tax_rates", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  rate: numeric("rate", { precision: 5, scale: 2 }).notNull(),
  // e.g. 18.00
  type: varchar("type", { length: 50 }).notNull().default("percentage"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
});
var price_lists = pgTable("price_lists", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull().default("retail"),
  // retail, wholesale
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
});
var products = pgTable("products", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  categoryId: uuid("category_id").references(() => categories.id),
  brandId: uuid("brand_id").references(() => brands.id),
  unitId: uuid("unit_id").references(() => units.id),
  taxRateId: uuid("tax_rate_id").references(() => tax_rates.id),
  name: varchar("name", { length: 255 }).notNull(),
  sku: varchar("sku", { length: 100 }).notNull(),
  description: text("description"),
  costPrice: numeric("cost_price", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  retailPrice: numeric("retail_price", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  hsnCode: varchar("hsn_code", { length: 10 }),
  trackInventory: boolean("track_inventory").notNull().default(true),
  reorderLevel: numeric("reorder_level", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
}, (table) => {
  return {
    skuIdx: uniqueIndex("idx_products_sku").on(table.tenantId, table.sku)
  };
});
var product_barcodes = pgTable("product_barcodes", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  barcode: varchar("barcode", { length: 100 }).notNull(),
  barcodeType: varchar("barcode_type", { length: 50 }).notNull().default("EAN13"),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => {
  return {
    barcodeIdx: uniqueIndex("idx_barcodes_lookup").on(table.tenantId, table.barcode)
  };
});
var product_prices = pgTable("product_prices", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  priceListId: uuid("price_list_id").notNull().references(() => price_lists.id),
  price: numeric("price", { precision: 19, scale: 4 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("INR"),
  minimumQuantity: numeric("minimum_quantity", { precision: 19, scale: 4 }).notNull().default("1.0000"),
  effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull().defaultNow(),
  effectiveTo: timestamp("effective_to", { withTimezone: true }),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
});

// ../../packages/database/src/schema/inventory/warehouses.ts
var locations = pgTable("locations", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull().default("store"),
  // store, warehouse, virtual
  locationCode: varchar("location_code", { length: 100 }).notNull(),
  // business key (e.g. WH-01)
  address: text("address"),
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
}, (table) => {
  return {
    codeIdx: uniqueIndex("idx_locations_code").on(table.tenantId, table.locationCode)
  };
});

// ../../packages/database/src/schema/inventory/stock_movements.ts
var inventory_transactions = pgTable("inventory_transactions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  type: varchar("type", { length: 50 }).notNull(),
  // receive, adjustment, sale, transfer
  status: varchar("status", { length: 50 }).notNull().default("completed"),
  // pending, completed, reversed
  performedBy: uuid("performed_by").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});
var stock_movements = pgTable("stock_movements", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessTransactionId: uuid("business_transaction_id").notNull().references(() => inventory_transactions.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  locationId: uuid("location_id").notNull().references(() => locations.id),
  quantity: numeric("quantity", { precision: 19, scale: 4 }).notNull(),
  // Positive for IN, Negative for OUT
  unitCost: numeric("unit_cost", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  type: varchar("type", { length: 50 }).notNull(),
  // receive, sale, adjustment, return
  referenceType: varchar("reference_type", { length: 100 }),
  // e.g. receipt, invoice
  referenceId: varchar("reference_id", { length: 100 }),
  reason: varchar("reason", { length: 255 }),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/inventory/stock_levels.ts
var stock_levels = pgTable("stock_levels", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  locationId: uuid("location_id").notNull().references(() => locations.id),
  currentQuantity: numeric("current_quantity", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  reservedQuantity: numeric("reserved_quantity", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  availableQuantity: numeric("available_quantity", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  // current - reserved
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/inventory/transfers.ts
var stock_transfers = pgTable("stock_transfers", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessTransactionId: uuid("business_transaction_id").notNull().references(() => inventory_transactions.id),
  sourceLocationId: uuid("source_location_id").notNull().references(() => locations.id),
  destinationLocationId: uuid("destination_location_id").notNull().references(() => locations.id),
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  // draft, pending, transit, received, cancelled
  sentAt: timestamp("sent_at", { withTimezone: true }),
  receivedAt: timestamp("received_at", { withTimezone: true }),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
});

// ../../packages/database/src/schema/crm/customers.ts
var customers = pgTable("customers", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  creditLimit: numeric("credit_limit", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  totalDue: numeric("total_due", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  loyaltyPoints: integer("loyalty_points").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
}, (table) => {
  return {
    phoneIdx: uniqueIndex("idx_customers_phone").on(table.tenantId, table.phone)
  };
});
var customer_ledger = pgTable("customer_ledger", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  customerId: uuid("customer_id").notNull().references(() => customers.id),
  type: varchar("type", { length: 50 }).notNull(),
  // charge, payment, refund, adjustment
  amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
  // Positive increases debt, negative decreases
  referenceType: varchar("reference_type", { length: 100 }),
  // e.g. sale, receipt
  referenceId: varchar("reference_id", { length: 100 }),
  reason: text("reason"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/crm/loyalty.ts
var loyalty_programs = pgTable("loyalty_programs", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  name: varchar("name", { length: 255 }).notNull(),
  pointsPerRupee: numeric("points_per_rupee", { precision: 19, scale: 4 }).notNull().default("0.0100"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});
var loyalty_transactions = pgTable("loyalty_transactions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  customerId: uuid("customer_id").notNull().references(() => customers.id),
  points: integer("points").notNull(),
  // Positive earned, negative redeemed
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/sales/cash_sessions.ts
var pos_sessions = pgTable("pos_sessions", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  storeId: uuid("store_id").notNull().references(() => locations.id),
  cashierId: uuid("cashier_id").notNull().references(() => users.id),
  openingCash: numeric("opening_cash", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  closingCash: numeric("closing_cash", { precision: 19, scale: 4 }),
  status: varchar("status", { length: 50 }).notNull().default("OPEN"),
  // OPEN, CLOSED, RECONCILED
  openedAt: timestamp("opened_at", { withTimezone: true }).defaultNow().notNull(),
  closedAt: timestamp("closed_at", { withTimezone: true })
});

// ../../packages/database/src/schema/sales/sales.ts
var sales = pgTable("sales", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  storeId: uuid("store_id").notNull().references(() => locations.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  customerId: uuid("customer_id").references(() => customers.id),
  registerSessionId: uuid("register_session_id").notNull().references(() => pos_sessions.id),
  terminalId: varchar("terminal_id", { length: 100 }),
  businessTransactionId: uuid("business_transaction_id").notNull().references(() => inventory_transactions.id),
  idempotencyKey: varchar("idempotency_key", { length: 100 }).notNull(),
  subtotal: numeric("subtotal", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  taxTotal: numeric("tax_total", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  discountTotal: numeric("discount_total", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  total: numeric("total", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  status: varchar("status", { length: 50 }).notNull().default("completed"),
  // completed, refunded, cancelled
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => {
  return {
    idempIdx: uniqueIndex("idx_sales_idempotency").on(table.tenantId, table.idempotencyKey)
  };
});

// ../../packages/database/src/schema/sales/sale_items.ts
var sale_items = pgTable("sale_items", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  saleId: uuid("sale_id").notNull().references(() => sales.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id),
  quantity: numeric("quantity", { precision: 19, scale: 4 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 19, scale: 4 }).notNull(),
  costPrice: numeric("cost_price", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  // locked cost price for margins
  lineTotal: numeric("line_total", { precision: 19, scale: 4 }).notNull(),
  taxAmount: numeric("tax_amount", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  discountAmount: numeric("discount_amount", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  hsnCode: varchar("hsn_code", { length: 10 })
});

// ../../packages/database/src/schema/sales/payments.ts
var payments = pgTable("payments", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  saleId: uuid("sale_id").notNull().references(() => sales.id, { onDelete: "cascade" }),
  method: varchar("method", { length: 50 }).notNull(),
  // cash, upi, card, customer_account
  amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("completed"),
  // completed, refunded
  provider: varchar("provider", { length: 100 }),
  // e.g. PhonePe
  referenceNumber: varchar("reference_number", { length: 100 }),
  notes: text("notes"),
  receivedAt: timestamp("received_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/procurement/suppliers.ts
var suppliers = pgTable("suppliers", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  name: varchar("name", { length: 255 }).notNull(),
  contactName: varchar("contact_name", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 255 }),
  gstin: varchar("gstin", { length: 15 }),
  totalOutstanding: numeric("total_outstanding", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  // AP balance
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: uuid("created_by"),
  updatedBy: uuid("updated_by"),
  deletedBy: uuid("deleted_by")
}, (table) => {
  return {
    gstinIdx: uniqueIndex("idx_suppliers_gstin").on(table.tenantId, table.gstin)
  };
});
var supplier_ledger = pgTable("supplier_ledger", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id),
  type: varchar("type", { length: 50 }).notNull(),
  // invoice, payment, debit_note, credit_note
  amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
  // Positive increases debt, negative decreases
  referenceType: varchar("reference_type", { length: 100 }),
  // e.g. grn, payment_receipt
  referenceId: varchar("reference_id", { length: 100 }),
  reason: text("reason"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/procurement/purchase_orders.ts
var purchase_orders = pgTable("purchase_orders", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id),
  documentNumber: varchar("document_number", { length: 100 }).notNull().unique(),
  // PO-2026-07-000034
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  // draft, approved, partial_receipt, completed, cancelled
  expectedDeliveryDate: timestamp("expected_delivery_date", { withTimezone: true }),
  notes: text("notes"),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});
var purchase_order_items = pgTable("purchase_order_items", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  purchaseOrderId: uuid("purchase_order_id").notNull().references(() => purchase_orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id),
  orderedQuantity: numeric("ordered_quantity", { precision: 19, scale: 4 }).notNull(),
  unitCost: numeric("unit_cost", { precision: 19, scale: 4 }).notNull(),
  lineTotal: numeric("line_total", { precision: 19, scale: 4 }).notNull()
});

// ../../packages/database/src/schema/procurement/grns.ts
var goods_receipts = pgTable("goods_receipts", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  businessId: uuid("business_id").notNull().references(() => businesses.id),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchase_orders.id),
  documentNumber: varchar("document_number", { length: 100 }).notNull().unique(),
  // GRN-2026-07-000008
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  // draft, received, inspected, completed, cancelled
  qualityInspectionStatus: varchar("quality_inspection_status", { length: 50 }).notNull().default("pending"),
  // pending, passed, failed, partial
  notes: text("notes"),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});
var goods_receipt_items = pgTable("goods_receipt_items", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  goodsReceiptId: uuid("goods_receipt_id").notNull().references(() => goods_receipts.id, { onDelete: "cascade" }),
  purchaseOrderItemId: uuid("purchase_order_item_id").references(() => purchase_order_items.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  receivedQuantity: numeric("received_quantity", { precision: 19, scale: 4 }).notNull(),
  acceptedQuantity: numeric("accepted_quantity", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  rejectedQuantity: numeric("rejected_quantity", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  unitCost: numeric("unit_cost", { precision: 19, scale: 4 }).notNull(),
  // actual landing cost
  lineTotal: numeric("line_total", { precision: 19, scale: 4 }).notNull()
});

// ../../packages/database/src/schema/accounting/expenses.ts
var expenses = pgTable("expenses", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  category: varchar("category", { length: 50 }).notNull(),
  // RENT, SALARIES, UTILITIES, TEA_COFFEE, MISC
  amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(),
  // CASH, BANK_TRANSFER, UPI
  sessionId: uuid("session_id").references(() => pos_sessions.id),
  // associated shift session (if paid from cash drawer)
  createdBy: uuid("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/accounting/journals.ts
var journals = pgTable("journals", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  referenceType: varchar("reference_type", { length: 50 }).notNull(),
  // SALE, EXPENSE, PROCUREMENT
  referenceId: uuid("reference_id").notNull(),
  documentNumber: varchar("document_number", { length: 100 }).notNull().unique(),
  // JV-2026-07-000001
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/accounting/ledgers.ts
var ledger_accounts = pgTable("ledger_accounts", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull(),
  // ASSET-CASH, REV-POS
  type: varchar("type", { length: 50 }).notNull(),
  // ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => {
  return {
    codeIdx: uniqueIndex("idx_ledger_accounts_code").on(table.tenantId, table.code)
  };
});
var ledger_entries = pgTable("ledger_entries", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  journalId: uuid("journal_id").notNull().references(() => journals.id, { onDelete: "cascade" }),
  accountId: uuid("account_id").notNull().references(() => ledger_accounts.id),
  type: varchar("type", { length: 10 }).notNull(),
  // DEBIT, CREDIT
  amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/schema/accounting/gst.ts
var gst_filings = pgTable("gst_filings", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  period: varchar("period", { length: 20 }).notNull(),
  // e.g., '2026-07'
  type: varchar("type", { length: 50 }).notNull(),
  // GSTR-1, GSTR-3B
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  // draft, filed, error
  totalTaxableValue: numeric("total_taxable_value", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  cgstAmount: numeric("cgst_amount", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  sgstAmount: numeric("sgst_amount", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  igstAmount: numeric("igst_amount", { precision: 19, scale: 4 }).notNull().default("0.0000"),
  filedAt: timestamp("filed_at", { withTimezone: true })
});

// ../../packages/database/src/schema/sync/events.ts
var events = pgTable("events", {
  id: uuid("id").primaryKey(),
  type: varchar("type", { length: 255 }).notNull(),
  // e.g. 'SaleCompleted'
  aggregateId: uuid("aggregate_id").notNull(),
  aggregateType: varchar("aggregate_type", { length: 255 }).notNull(),
  // e.g. 'Sale'
  payload: jsonb("payload").notNull(),
  metadata: jsonb("metadata").notNull(),
  serverSequence: bigserial("server_sequence", { mode: "bigint" }).notNull(),
  // ordering BIGINT sequence
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow()
});

// ../../packages/database/src/schema/sync/outbox.ts
var outbox = pgTable("outbox", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").references(() => tenants.id),
  aggregateId: uuid("aggregate_id").notNull(),
  aggregateType: varchar("aggregate_type", { length: 255 }).notNull(),
  eventType: varchar("event_type", { length: 255 }).notNull(),
  payload: jsonb("payload").notNull(),
  state: varchar("state", { length: 50 }).notNull().default("PENDING"),
  // PENDING, PROCESSED, FAILED
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true })
});

// ../../packages/database/src/schema/sync/snapshots.ts
var snapshots = pgTable("snapshots", {
  id: uuid("id").primaryKey(),
  aggregateId: uuid("aggregate_id").notNull().unique(),
  aggregateType: varchar("aggregate_type", { length: 255 }).notNull(),
  state: jsonb("state").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});

// ../../packages/database/src/index.ts
var import_path2 = __toESM(require("path"));
var dbDir = import_path2.default.resolve(__dirname, "../local_db");
var client = new import_pglite4.PGlite(dbDir);
var db = drizzle(client, { schema: schema_exports });

// src/services/ReplicationApplicationService.ts
var import_repositories2 = require("@app/repositories");
var ReplicationApplicationService = class {
  constructor() {
    this.productRepo = new import_repositories2.PgProductRepository();
    this.customerRepo = new import_repositories2.PgCustomerRepository();
    this.saleRepo = new import_repositories2.PgSaleRepository();
  }
  async processBatch(payload) {
    const response = {
      accepted: [],
      rejected: [],
      conflicts: [],
      serverSequence: 0
    };
    for (const evt of payload.events) {
      try {
        await db.transaction(async (tx) => {
          const existing = await tx.select().from(events).where(eq(events.id, evt.id));
          if (existing.length > 0) {
            response.accepted.push(evt.id);
            return;
          }
          await tx.insert(events).values({
            id: evt.id,
            aggregateId: evt.aggregateId,
            aggregateType: evt.aggregateType,
            type: evt.type,
            payload: evt.payload,
            metadata: {
              ...evt.metadata,
              deviceId: payload.deviceId,
              storeId: payload.storeId
            },
            version: evt.version || 1,
            timestamp: new Date(evt.timestamp)
          });
          await this.projectEvent(evt);
          response.accepted.push(evt.id);
        });
      } catch (err) {
        console.error(`Failed to process event ${evt.id}:`, err);
        response.rejected.push({ id: evt.id, reason: err.message });
      }
    }
    response.serverSequence = Date.now();
    return response;
  }
  async projectEvent(evt) {
    const { aggregateType, payload } = evt;
    switch (aggregateType) {
      case "Product":
        await this.productRepo.upsertSnapshot(payload);
        break;
      case "Customer":
        await this.customerRepo.upsertSnapshot(payload);
        break;
      case "Sale":
        await this.saleRepo.upsertSnapshot(payload);
        break;
      default:
        break;
    }
  }
};

// src/routes/v2/sync.ts
async function sync_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const replicationService = new ReplicationApplicationService();
  const SyncReplicationPayloadSchema = import_zod2.z.object({
    deviceId: import_zod2.z.string(),
    storeId: import_zod2.z.string(),
    tenantId: import_zod2.z.string(),
    lastServerSequence: import_zod2.z.number(),
    events: import_zod2.z.array(import_zod2.z.any())
  });
  fastify2.post("/push", {
    schema: {
      tags: ["Sync"],
      body: SyncReplicationPayloadSchema
    }
  }, async (request, reply) => {
    try {
      const payload = request.body;
      payload.tenantId = request.user.businessId.toString();
      const result = await replicationService.processBatch(payload);
      return result;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Replication failed", details: err.message });
    }
  });
  fastify2.get("/status", async (request, reply) => {
    try {
      return { sequence: Date.now() };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to get sync status" });
    }
  });
}

// src/routes/v2/auth.ts
var import_validation = require("@app/validation");
var import_zod3 = require("zod");
var import_bcrypt = __toESM(require_bcrypt());
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"));
var LoginSchema = import_zod3.z.object({
  phone: import_zod3.z.string(),
  password: import_zod3.z.string()
});
async function auth_default2(fastify2) {
  fastify2.post("/login", {
    schema: {
      tags: ["Auth"],
      response: { 400: import_validation.ErrorSchema, 401: import_validation.ErrorSchema, 404: import_validation.NotFoundErrorSchema, 409: import_validation.ConflictErrorSchema, 500: import_validation.ErrorSchema },
      body: LoginSchema
    }
  }, async (request, reply) => {
    const { phone, password } = request.body;
    try {
      const user = await fastify2.registry.userRepo.findByPhone(phone);
      if (!user) {
        return reply.status(401).send({ error: "Invalid phone or password." });
      }
      const valid = await import_bcrypt.default.compare(password, user.password_hash);
      if (!valid) {
        return reply.status(401).send({ error: "Invalid phone or password." });
      }
      const token = import_jsonwebtoken2.default.sign(
        { userId: user.id, businessId: user.business_id, role: user.role },
        process.env.JWT_SECRET || "stockbhandar_secret_mvp",
        { expiresIn: "30d" }
      );
      const business = await fastify2.registry.settingsRepo.getBusinessProfile(user.business_id);
      const subDetails = await fastify2.registry.settingsRepo.getSubscriptionDetails(user.business_id);
      const modules = subDetails?.modules?.length ? subDetails.modules : { billing: true, inventory: true, crm: true, reports: true };
      const subscription = subDetails?.subscription || { plan: "pro", status: "active" };
      return {
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          businessId: user.business_id,
          businessName: business?.name || "My Store",
          modules,
          subscription
        }
      };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Login failed." });
    }
  });
}

// src/routes/v2/team.ts
var import_zod4 = require("zod");
var import_validation2 = require("@app/validation");
var import_bcrypt2 = __toESM(require_bcrypt());
async function team_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  fastify2.post("/invite", {
    schema: { tags: ["Team"], response: { 400: import_validation2.ErrorSchema, 401: import_validation2.ErrorSchema, 404: import_validation2.NotFoundErrorSchema, 409: import_validation2.ConflictErrorSchema, 500: import_validation2.ErrorSchema }, body: import_validation2.InviteUserSchema }
  }, async (request, reply) => {
    const { name, phone, role, password } = request.body;
    const bId = request.user.businessId;
    const inviterId = request.user.userId;
    const { userRepo, teamRepo } = fastify2.registry;
    try {
      const existing = await userRepo.findByPhone(phone, bId);
      if (existing) {
        return reply.status(409).send({ error: "User with this phone already exists" });
      }
      const hash = await import_bcrypt2.default.hash(password || "1234", 10);
      const newUser = await userRepo.create({ businessId: bId, name, phone, passwordHash: hash, role, inviterId });
      await teamRepo.logActivity(bId, inviterId, "USER_INVITED", "user", newUser.id, { name, role }, request.ip);
      return reply.code(201).send(newUser);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to invite user." });
    }
  });
  fastify2.get("/users", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const users2 = await fastify2.registry.userRepo.findAllByBusiness(bId);
      return users2;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch users." });
    }
  });
  fastify2.put("/users/:id/role", {
    schema: {
      tags: ["Team"],
      response: { 400: import_validation2.ErrorSchema, 401: import_validation2.ErrorSchema, 404: import_validation2.NotFoundErrorSchema, 409: import_validation2.ConflictErrorSchema, 500: import_validation2.ErrorSchema },
      params: import_zod4.z.object({ id: import_zod4.z.coerce.number() }),
      body: import_validation2.ChangeRoleSchema
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    const targetId = request.params.id;
    const { role } = request.body;
    if (targetId === userId) return reply.status(400).send({ error: "Cannot change your own role" });
    try {
      const updated = await fastify2.registry.userRepo.updateRole(targetId, bId, role);
      if (!updated) return reply.status(404).send({ error: "User not found" });
      await fastify2.registry.teamRepo.logActivity(bId, userId, "ROLE_CHANGED", "user", targetId, { newRole: role }, request.ip);
      return updated;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update role." });
    }
  });
  fastify2.put("/users/:id/toggle", {
    schema: { tags: ["Team"], response: { 400: import_validation2.ErrorSchema, 401: import_validation2.ErrorSchema, 404: import_validation2.NotFoundErrorSchema, 409: import_validation2.ConflictErrorSchema, 500: import_validation2.ErrorSchema }, params: import_zod4.z.object({ id: import_zod4.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    const targetId = request.params.id;
    if (targetId === userId) return reply.status(400).send({ error: "Cannot deactivate yourself" });
    try {
      const updated = await fastify2.registry.userRepo.toggleActive(targetId, bId);
      if (!updated) return reply.status(404).send({ error: "User not found" });
      await fastify2.registry.teamRepo.logActivity(bId, userId, updated.is_active ? "USER_ACTIVATED" : "USER_DEACTIVATED", "user", targetId, {}, request.ip);
      return updated;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to toggle user." });
    }
  });
  fastify2.get("/audit-logs", {
    schema: {
      tags: ["Team"],
      response: { 400: import_validation2.ErrorSchema, 401: import_validation2.ErrorSchema, 404: import_validation2.NotFoundErrorSchema, 409: import_validation2.ConflictErrorSchema, 500: import_validation2.ErrorSchema },
      querystring: import_zod4.z.object({
        limit: import_zod4.z.coerce.number().optional().default(50),
        offset: import_zod4.z.coerce.number().optional().default(0),
        action: import_zod4.z.string().optional(),
        userId: import_zod4.z.coerce.number().optional()
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { limit, offset, action, userId } = request.query;
    try {
      const logs = await fastify2.registry.teamRepo.getAuditLogs(bId, limit, offset, action, userId);
      return logs;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch audit logs." });
    }
  });
}

// src/routes/v2/supplier.ts
var import_zod5 = require("zod");
var import_validation3 = require("@app/validation");
async function supplier_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { supplierRepo } = fastify2.registry;
  fastify2.post("/", {
    schema: { tags: ["Supplier"], response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema }, body: import_validation3.SupplierSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const supplier = await supplierRepo.createSupplier(bId, request.body);
      return reply.code(201).send(supplier);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to create supplier" });
    }
  });
  fastify2.get("/", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const suppliers2 = await supplierRepo.getSuppliers(bId);
      return suppliers2;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch suppliers" });
    }
  });
  fastify2.get("/:id", {
    schema: { tags: ["Supplier"], response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema }, params: import_zod5.z.object({ id: import_zod5.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const supplier = await supplierRepo.getSupplierById(request.params.id, bId);
      if (!supplier) return reply.status(404).send({ error: "Supplier not found" });
      return supplier;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch supplier" });
    }
  });
  fastify2.put("/:id", {
    schema: {
      tags: ["Supplier"],
      response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema },
      params: import_zod5.z.object({ id: import_zod5.z.coerce.number() }),
      body: import_validation3.SupplierSchema
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const supplier = await supplierRepo.updateSupplier(request.params.id, bId, request.body);
      if (!supplier) return reply.status(404).send({ error: "Supplier not found" });
      return supplier;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update supplier" });
    }
  });
  fastify2.post("/po", {
    schema: { tags: ["Supplier"], response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema }, body: import_validation3.CreatePOSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const po = await supplierRepo.createPO(bId, userId, request.body);
      return reply.code(201).send(po);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message });
    }
  });
  fastify2.get("/po", {
    schema: {
      tags: ["Supplier"],
      response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema },
      querystring: import_zod5.z.object({
        status: import_zod5.z.string().optional(),
        limit: import_zod5.z.coerce.number().optional().default(50),
        offset: import_zod5.z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const pos = await supplierRepo.getPOs(bId, request.query.status, request.query.limit, request.query.offset);
      return pos;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch POs" });
    }
  });
  fastify2.get("/po/:id", {
    schema: { tags: ["Supplier"], response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema }, params: import_zod5.z.object({ id: import_zod5.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const po = await supplierRepo.getPOById(request.params.id, bId);
      if (!po) return reply.status(404).send({ error: "PO not found" });
      return po;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch PO" });
    }
  });
  fastify2.post("/po/:id/receive", {
    schema: { tags: ["Supplier"], response: { 400: import_validation3.ErrorSchema, 401: import_validation3.ErrorSchema, 404: import_validation3.NotFoundErrorSchema, 409: import_validation3.ConflictErrorSchema, 500: import_validation3.ErrorSchema }, params: import_zod5.z.object({ id: import_zod5.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const success = await supplierRepo.receivePO(request.params.id, bId);
      if (!success) return reply.status(404).send({ error: "PO not found or already received" });
      return { message: "PO received, stock updated" };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message });
    }
  });
}

// src/routes/v2/settings.ts
var import_validation4 = require("@app/validation");
async function settings_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { settingsRepo } = fastify2.registry;
  fastify2.get("/business-profile", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const profile = await settingsRepo.getBusinessProfile(bId);
      if (!profile) return reply.status(404).send({ error: "Business not found" });
      return profile;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch business profile" });
    }
  });
  fastify2.put("/business-profile", {
    schema: { tags: ["Settings"], response: { 400: import_validation4.ErrorSchema, 401: import_validation4.ErrorSchema, 404: import_validation4.NotFoundErrorSchema, 409: import_validation4.ConflictErrorSchema, 500: import_validation4.ErrorSchema }, body: import_validation4.BusinessProfileSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const updated = await settingsRepo.updateBusinessProfile(bId, request.body);
      return updated;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update business profile" });
    }
  });
  fastify2.get("/subscription", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const details = await settingsRepo.getSubscriptionDetails(bId);
      return details;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch subscription details" });
    }
  });
  fastify2.get("/pos", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const settings = await settingsRepo.getPosSettings(bId);
      return settings;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch POS settings" });
    }
  });
  fastify2.put("/pos", {
    schema: { tags: ["Settings"], response: { 400: import_validation4.ErrorSchema, 401: import_validation4.ErrorSchema, 404: import_validation4.NotFoundErrorSchema, 409: import_validation4.ConflictErrorSchema, 500: import_validation4.ErrorSchema }, body: import_validation4.PosSettingsSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const updated = await settingsRepo.updatePosSettings(bId, request.body);
      return updated;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update POS settings" });
    }
  });
  fastify2.get("/product", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const settings = await settingsRepo.getProductSettings(bId);
      return settings;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch product settings" });
    }
  });
  fastify2.put("/product", {
    schema: { tags: ["Settings"], response: { 400: import_validation4.ErrorSchema, 401: import_validation4.ErrorSchema, 404: import_validation4.NotFoundErrorSchema, 409: import_validation4.ConflictErrorSchema, 500: import_validation4.ErrorSchema }, body: import_validation4.ProductSettingsSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const updated = await settingsRepo.updateProductSettings(bId, request.body);
      return updated;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update product settings" });
    }
  });
  fastify2.get("/invoice", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const settings = await settingsRepo.getInvoiceSettings(bId);
      return settings;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch invoice settings" });
    }
  });
  fastify2.put("/invoice", {
    schema: { tags: ["Settings"], response: { 400: import_validation4.ErrorSchema, 401: import_validation4.ErrorSchema, 404: import_validation4.NotFoundErrorSchema, 409: import_validation4.ConflictErrorSchema, 500: import_validation4.ErrorSchema }, body: import_validation4.InvoiceSettingsSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const updated = await settingsRepo.updateInvoiceSettings(bId, request.body);
      return updated;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update invoice settings" });
    }
  });
}

// src/routes/v2/returns.ts
var import_zod6 = require("zod");
var import_validation5 = require("@app/validation");
async function returns_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { returnRepo } = fastify2.registry;
  fastify2.post("/", {
    schema: { tags: ["Returns"], response: { 400: import_validation5.ErrorSchema, 401: import_validation5.ErrorSchema, 404: import_validation5.NotFoundErrorSchema, 409: import_validation5.ConflictErrorSchema, 500: import_validation5.ErrorSchema }, body: import_validation5.CreateReturnSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const returnData = await returnRepo.createReturn(bId, userId, request.body);
      return reply.code(201).send(returnData);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(err.message.includes("not found") || err.message.includes("Cannot return") ? 400 : 500).send({ error: err.message || "Failed to create return" });
    }
  });
  fastify2.get("/", {
    schema: {
      tags: ["Returns"],
      response: { 400: import_validation5.ErrorSchema, 401: import_validation5.ErrorSchema, 404: import_validation5.NotFoundErrorSchema, 409: import_validation5.ConflictErrorSchema, 500: import_validation5.ErrorSchema },
      querystring: import_zod6.z.object({
        limit: import_zod6.z.coerce.number().optional().default(50),
        offset: import_zod6.z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const returns = await returnRepo.getReturns(bId, request.query.limit, request.query.offset);
      return returns;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch returns" });
    }
  });
  fastify2.get("/:id", {
    schema: { tags: ["Returns"], response: { 400: import_validation5.ErrorSchema, 401: import_validation5.ErrorSchema, 404: import_validation5.NotFoundErrorSchema, 409: import_validation5.ConflictErrorSchema, 500: import_validation5.ErrorSchema }, params: import_zod6.z.object({ id: import_zod6.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const returnDetail = await returnRepo.getReturnDetail(request.params.id, bId);
      if (!returnDetail) return reply.status(404).send({ error: "Return not found" });
      return returnDetail;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch return details" });
    }
  });
}

// src/routes/v2/reports.ts
var import_validation6 = require("@app/validation");
var import_zod7 = require("zod");
async function reports_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { reportRepo } = fastify2.registry;
  fastify2.get("/daily-sale", {
    schema: {
      tags: ["Reports"],
      response: { 400: import_validation6.ErrorSchema, 401: import_validation6.ErrorSchema, 404: import_validation6.NotFoundErrorSchema, 409: import_validation6.ConflictErrorSchema, 500: import_validation6.ErrorSchema },
      querystring: import_zod7.z.object({
        sessionId: import_zod7.z.coerce.number()
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { sessionId } = request.query;
    try {
      const data = await reportRepo.getDailySaleData(bId, sessionId);
      if (!data) return reply.status(404).send({ error: "Session not found." });
      const { session, sales: sales2, itemRows, paymentAgg, cashIO } = data;
      const totalOrders = sales2.length;
      const grandTotal = sales2.reduce((s, r) => s + parseFloat(r.total), 0);
      const totalDiscount = sales2.reduce((s, r) => s + parseFloat(r.discount_amount || 0), 0);
      const totalTax = sales2.reduce((s, r) => s + parseFloat(r.gst_amount || 0), 0);
      const categories2 = {};
      itemRows.forEach((item) => {
        const cat = item.category || "Uncategorized";
        if (!categories2[cat]) categories2[cat] = [];
        categories2[cat].push(item);
      });
      const today = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
      const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Daily Sales Report</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; color: #1e293b; background: #f8fafc; padding: 24px; }
  .report { max-width: 800px; margin: 0 auto; background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 32px; }
  h1 { font-size: 24px; margin-bottom: 4px; }
  .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
  .date-badge { display: inline-block; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px 12px; font-size: 13px; margin-bottom: 24px; }
  .section { margin-bottom: 24px; }
  .section-title { font-size: 14px; font-weight: 700; text-transform: uppercase; color: #10b981; padding: 6px 12px; background: #d1fae5; border-left: 3px solid #10b981; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
  th { font-weight: 600; color: #64748b; font-size: 12px; text-transform: uppercase; }
  .text-right { text-align: right; }
  .cat-header { font-weight: 700; background: #f1f5f9; }
  .total-row { font-weight: 700; border-top: 2px solid #1e293b; }
  .grand-total { font-size: 18px; font-weight: 800; }
  .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .summary-card { padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px; }
  .summary-card .label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; }
  .summary-card .value { font-size: 24px; font-weight: 700; margin-top: 4px; }
  @media print { body { padding: 0; background: white; } .report { border: none; box-shadow: none; } }
</style></head><body>
<div class="report">
  <h1>Daily Sales Report</h1>
  <div class="meta">${session.user_name} &mdash; ${session.business_name} &mdash; Session #${session.id}</div>
  <div class="date-badge">As of ${today}</div>

  <div class="summary-grid">
    <div class="summary-card"><div class="label">Total Orders</div><div class="value">${totalOrders}</div></div>
    <div class="summary-card"><div class="label">Grand Total</div><div class="value grand-total">\u20B9${grandTotal.toFixed(2)}</div></div>
  </div>

  <div class="section">
    <div class="section-title">Sales by Product</div>
    <table>
      <thead><tr><th>Product</th><th class="text-right">Qty</th><th class="text-right">Amount</th></tr></thead>
      <tbody>
      ${Object.entries(categories2).map(([cat, items]) => `
        <tr class="cat-header"><td colspan="3">${cat}</td></tr>
        ${items.map((i) => `<tr><td>&nbsp;&nbsp;${i.product_name}</td><td class="text-right">${parseFloat(i.total_qty)}</td><td class="text-right">\u20B9${parseFloat(i.total_amount).toFixed(2)}</td></tr>`).join("")}
      `).join("")}
      <tr class="total-row"><td>Total</td><td class="text-right">${itemRows.reduce((s, i) => s + parseFloat(i.total_qty), 0)}</td><td class="text-right">\u20B9${grandTotal.toFixed(2)}</td></tr>
      </tbody>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Taxes</div>
    <table><tbody>
      <tr><td>GST Total</td><td class="text-right">\u20B9${totalTax.toFixed(2)}</td></tr>
      <tr><td>GST Total</td><td class="text-right">\u20B9${totalTax.toFixed(2)}</td></tr>
    </tbody></table>
  </div>

  <div class="section">
    <div class="section-title">Payments</div>
    <table><tbody>
      ${paymentAgg.map((p) => `<tr><td>${p.payment_type} (${p.count} orders)</td><td class="text-right">\u20B9${parseFloat(p.total).toFixed(2)}</td></tr>`).join("")}
      <tr class="total-row"><td>Total</td><td class="text-right grand-total">\u20B9${grandTotal.toFixed(2)}</td></tr>
    </tbody></table>
  </div>

  ${totalDiscount > 0 ? `
  <div class="section">
    <div class="section-title">Discounts</div>
    <table><tbody><tr><td>Total Discounts</td><td class="text-right">\u20B9${totalDiscount.toFixed(2)}</td></tr></tbody></table>
  </div>` : ""}

  <div class="section">
    <div class="section-title">Session Control</div>
    <table><tbody>
      <tr><td>Opening Cash</td><td class="text-right">\u20B9${parseFloat(session.opening_cash).toFixed(2)}</td></tr>
      <tr><td>Total Sales</td><td class="text-right">\u20B9${grandTotal.toFixed(2)}</td></tr>
      <tr><td>Total Transactions</td><td class="text-right">${totalOrders}</td></tr>
      ${cashIO.length > 0 ? cashIO.map((c) => `<tr><td>Cash ${c.type}: ${c.reason}</td><td class="text-right">\u20B9${parseFloat(c.amount).toFixed(2)}</td></tr>`).join("") : ""}
    </tbody></table>
  </div>

  <div class="section">
    <div class="section-title">Transaction Log</div>
    <table>
      <thead><tr><th>#</th><th>Time</th><th>Payment</th><th>Customer</th><th class="text-right">Amount</th></tr></thead>
      <tbody>
      ${sales2.map((s, i) => `<tr><td>${i + 1}</td><td>${new Date(s.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</td><td>${s.payment_type}</td><td>${s.customer_name || "\u2014"}</td><td class="text-right">\u20B9${parseFloat(s.total).toFixed(2)}</td></tr>`).join("")}
      </tbody>
    </table>
  </div>
</div></body></html>`;
      reply.header("Content-Type", "text/html");
      return reply.send(html);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to generate report." });
    }
  });
}

// src/routes/v2/invoices.ts
var import_zod8 = require("zod");
var import_validation7 = require("@app/validation");
async function invoices_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { invoiceRepo } = fastify2.registry;
  fastify2.post("/", {
    schema: { tags: ["Invoices"], response: { 400: import_validation7.ErrorSchema, 401: import_validation7.ErrorSchema, 404: import_validation7.NotFoundErrorSchema, 409: import_validation7.ConflictErrorSchema, 500: import_validation7.ErrorSchema }, body: import_validation7.CreateInvoiceSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const invoice = await invoiceRepo.createInvoice(bId, request.body);
      return reply.code(201).send(invoice);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message || "Failed to create invoice" });
    }
  });
  fastify2.get("/", {
    schema: {
      tags: ["Invoices"],
      response: { 400: import_validation7.ErrorSchema, 401: import_validation7.ErrorSchema, 404: import_validation7.NotFoundErrorSchema, 409: import_validation7.ConflictErrorSchema, 500: import_validation7.ErrorSchema },
      querystring: import_zod8.z.object({
        status: import_zod8.z.string().optional(),
        limit: import_zod8.z.coerce.number().optional().default(50),
        offset: import_zod8.z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const invoices = await invoiceRepo.getInvoices(bId, request.query.status, request.query.limit, request.query.offset);
      return invoices;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch invoices" });
    }
  });
  fastify2.get("/:id", {
    schema: { tags: ["Invoices"], response: { 400: import_validation7.ErrorSchema, 401: import_validation7.ErrorSchema, 404: import_validation7.NotFoundErrorSchema, 409: import_validation7.ConflictErrorSchema, 500: import_validation7.ErrorSchema }, params: import_zod8.z.object({ id: import_zod8.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const invoice = await invoiceRepo.getInvoiceById(request.params.id, bId);
      if (!invoice) return reply.status(404).send({ error: "Invoice not found" });
      return invoice;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch invoice details" });
    }
  });
  fastify2.post("/generate-from-sale/:saleId", {
    schema: { tags: ["Invoices"], response: { 400: import_validation7.ErrorSchema, 401: import_validation7.ErrorSchema, 404: import_validation7.NotFoundErrorSchema, 409: import_validation7.ConflictErrorSchema, 500: import_validation7.ErrorSchema }, params: import_zod8.z.object({ saleId: import_zod8.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const invoice = await invoiceRepo.generateFromSale(request.params.saleId, bId);
      return reply.code(201).send(invoice);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(err.message === "Sale not found" ? 404 : 500).send({ error: err.message || "Failed to generate invoice" });
    }
  });
}

// src/routes/v2/expenses.ts
var import_zod9 = require("zod");
var import_validation8 = require("@app/validation");
async function expenses_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { expenseRepo } = fastify2.registry;
  fastify2.get("/categories", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const categories2 = await expenseRepo.getCategories(bId);
      return categories2;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch categories" });
    }
  });
  fastify2.post("/categories", {
    schema: { tags: ["Expenses"], response: { 400: import_validation8.ErrorSchema, 401: import_validation8.ErrorSchema, 404: import_validation8.NotFoundErrorSchema, 409: import_validation8.ConflictErrorSchema, 500: import_validation8.ErrorSchema }, body: import_validation8.ExpenseCategorySchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const category = await expenseRepo.createCategory(bId, request.body);
      return reply.code(201).send(category);
    } catch (err) {
      fastify2.log.error(err);
      if (err.message === "Category already exists") {
        return reply.status(409).send({ error: err.message });
      }
      return reply.status(500).send({ error: "Failed to create category" });
    }
  });
  fastify2.post("/", {
    schema: { tags: ["Expenses"], response: { 400: import_validation8.ErrorSchema, 401: import_validation8.ErrorSchema, 404: import_validation8.NotFoundErrorSchema, 409: import_validation8.ConflictErrorSchema, 500: import_validation8.ErrorSchema }, body: import_validation8.CreateExpenseSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const expense = await expenseRepo.createExpense(bId, userId, request.body);
      return reply.code(201).send(expense);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to create expense" });
    }
  });
  fastify2.get("/", {
    schema: {
      tags: ["Expenses"],
      response: { 400: import_validation8.ErrorSchema, 401: import_validation8.ErrorSchema, 404: import_validation8.NotFoundErrorSchema, 409: import_validation8.ConflictErrorSchema, 500: import_validation8.ErrorSchema },
      querystring: import_zod9.z.object({
        startDate: import_zod9.z.string().optional(),
        endDate: import_zod9.z.string().optional(),
        categoryId: import_zod9.z.coerce.number().optional(),
        limit: import_zod9.z.coerce.number().optional().default(50),
        offset: import_zod9.z.coerce.number().optional().default(0)
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const expenses2 = await expenseRepo.getExpenses(bId, request.query);
      return expenses2;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch expenses" });
    }
  });
  fastify2.get("/summary", {
    schema: {
      tags: ["Expenses"],
      response: { 400: import_validation8.ErrorSchema, 401: import_validation8.ErrorSchema, 404: import_validation8.NotFoundErrorSchema, 409: import_validation8.ConflictErrorSchema, 500: import_validation8.ErrorSchema },
      querystring: import_zod9.z.object({
        period: import_zod9.z.string().optional().default("30d")
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { period } = request.query;
    try {
      const summary = await expenseRepo.getExpenseSummary(bId, period);
      return summary;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch expense summary" });
    }
  });
  fastify2.delete("/:id", {
    schema: { tags: ["Expenses"], response: { 400: import_validation8.ErrorSchema, 401: import_validation8.ErrorSchema, 404: import_validation8.NotFoundErrorSchema, 409: import_validation8.ConflictErrorSchema, 500: import_validation8.ErrorSchema }, params: import_zod9.z.object({ id: import_zod9.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const deleted = await expenseRepo.deleteExpense(request.params.id, bId);
      if (!deleted) return reply.status(404).send({ error: "Expense not found" });
      return { message: "Deleted" };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to delete expense" });
    }
  });
}

// src/routes/v2/products.ts
var import_zod10 = require("zod");
var import_validation9 = require("@app/validation");
async function products_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { productRepo } = fastify2.registry;
  fastify2.get("/search", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, querystring: import_zod10.z.object({ q: import_zod10.z.string().min(1) }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { q } = request.query;
    try {
      return await productRepo.search(q, bId);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Search failed" });
    }
  });
  fastify2.get("/stats", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      return await productRepo.getStats(bId);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch stats" });
    }
  });
  fastify2.get("/categories", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      return await productRepo.getCategories(bId);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch categories" });
    }
  });
  fastify2.get("/barcode/:barcode", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, params: import_zod10.z.object({ barcode: import_zod10.z.string() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { barcode } = request.params;
    try {
      const product = await productRepo.findByBarcode(barcode, bId);
      if (!product) return reply.status(404).send({ error: "Product not found" });
      return product;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch product" });
    }
  });
  fastify2.get("/", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, querystring: import_validation9.ProductQuerySchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    try {
      return await productRepo.findAll(bId, request.query);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch products" });
    }
  });
  fastify2.get("/:id", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, params: import_zod10.z.object({ id: import_zod10.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { id } = request.params;
    try {
      const product = await productRepo.findById(id, bId);
      if (!product) return reply.status(404).send({ error: "Product not found" });
      return product;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch product" });
    }
  });
  fastify2.post("/", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, body: import_validation9.CreateProductSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const { createProduct } = fastify2.registry;
      const product = await createProduct.execute({
        businessId: bId,
        userId,
        ...request.body
      });
      return reply.code(201).send(product);
    } catch (err) {
      fastify2.log.error(err);
      if (err.code === "23505") {
        return reply.status(409).send({ error: "A product with this SKU or barcode already exists." });
      }
      return reply.status(500).send({ error: "Failed to create product" });
    }
  });
  fastify2.put("/:id", {
    schema: {
      tags: ["Products"],
      response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema },
      params: import_zod10.z.object({ id: import_zod10.z.coerce.number() }),
      body: import_validation9.UpdateProductSchema
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    const { id } = request.params;
    try {
      const { updateProduct } = fastify2.registry;
      const product = await updateProduct.execute({
        productId: id,
        businessId: bId,
        userId,
        details: request.body,
        barcodes: request.body.barcodes,
        prices: request.body.prices
      });
      return product;
    } catch (err) {
      fastify2.log.error(err);
      if (err.message === "Product not found") {
        return reply.status(404).send({ error: "Product not found" });
      }
      if (err.code === "23505") {
        return reply.status(409).send({ error: "A product with this SKU or barcode already exists." });
      }
      return reply.status(500).send({ error: "Failed to update product" });
    }
  });
  fastify2.put("/bulk-status", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, body: import_zod10.z.object({ ids: import_zod10.z.array(import_zod10.z.number()), status: import_zod10.z.string() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { ids, status } = request.body;
    try {
      const count = await productRepo.bulkUpdateStatus(ids, bId, status);
      return { message: `Updated ${count} products` };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to update products" });
    }
  });
  fastify2.post("/bulk-delete", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, body: import_zod10.z.object({ ids: import_zod10.z.array(import_zod10.z.number()) }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { ids } = request.body;
    try {
      const count = await productRepo.bulkDelete(ids, bId);
      return { message: `Deleted ${count} products` };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to delete products" });
    }
  });
  fastify2.delete("/:id", {
    schema: { tags: ["Products"], response: { 400: import_validation9.ErrorSchema, 401: import_validation9.ErrorSchema, 404: import_validation9.NotFoundErrorSchema, 409: import_validation9.ConflictErrorSchema, 500: import_validation9.ErrorSchema }, params: import_zod10.z.object({ id: import_zod10.z.coerce.number() }) }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { id } = request.params;
    try {
      const deleted = await productRepo.delete(id, bId);
      if (!deleted) return reply.status(404).send({ error: "Product not found" });
      return { message: "Deleted successfully" };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to delete product" });
    }
  });
}

// src/routes/v2/sales.ts
var import_zod11 = require("zod");
var import_validation10 = require("@app/validation");
var CheckoutPayloadSchema = import_zod11.z.object({
  customerId: import_zod11.z.number().nullable().optional(),
  registerSessionId: import_zod11.z.string(),
  terminalId: import_zod11.z.string().nullable().optional(),
  businessTransactionId: import_zod11.z.string(),
  idempotencyKey: import_zod11.z.string(),
  items: import_zod11.z.array(
    import_zod11.z.object({
      productId: import_zod11.z.number(),
      quantity: import_zod11.z.number().positive(),
      unitPrice: import_zod11.z.number().min(0),
      taxAmount: import_zod11.z.number().min(0),
      discountAmount: import_zod11.z.number().min(0)
    })
  ).min(1),
  payments: import_zod11.z.array(
    import_zod11.z.object({
      method: import_zod11.z.string(),
      amount: import_zod11.z.number().positive(),
      provider: import_zod11.z.string().nullable().optional(),
      referenceNumber: import_zod11.z.string().nullable().optional(),
      notes: import_zod11.z.string().nullable().optional()
    })
  ).min(1),
  discountTotal: import_zod11.z.number().min(0).optional()
});
async function sales_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  fastify2.post("/checkout", {
    schema: {
      tags: ["Sales"],
      response: { 400: import_validation10.ErrorSchema, 500: import_validation10.ErrorSchema },
      body: CheckoutPayloadSchema
    }
  }, async (request, reply) => {
    const businessId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const receipt = await fastify2.registry.completeSaleWorkflow.execute({
        businessId,
        userId,
        ...request.body
      });
      return reply.code(201).send(receipt);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message || "Failed to complete checkout" });
    }
  });
}

// src/routes/v2/inventory.ts
var import_validation11 = require("@app/validation");
async function inventory_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { receiveStock, adjustStock } = fastify2.registry;
  fastify2.post("/receive", {
    schema: { tags: ["Inventory"], response: { 400: import_validation11.ErrorSchema, 401: import_validation11.ErrorSchema, 404: import_validation11.NotFoundErrorSchema, 409: import_validation11.ConflictErrorSchema, 500: import_validation11.ErrorSchema }, body: import_validation11.ReceiveStockSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const result = await receiveStock.execute({
        businessId: bId,
        productId: request.body.productId,
        locationId: request.body.locationId,
        quantity: request.body.quantity,
        referenceType: request.body.referenceType,
        referenceId: request.body.referenceId,
        reason: request.body.reason,
        userId
      });
      return reply.code(201).send(result);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message || "Failed to receive stock" });
    }
  });
  fastify2.post("/adjust", {
    schema: { tags: ["Inventory"], response: { 400: import_validation11.ErrorSchema, 401: import_validation11.ErrorSchema, 404: import_validation11.NotFoundErrorSchema, 409: import_validation11.ConflictErrorSchema, 500: import_validation11.ErrorSchema }, body: import_validation11.AdjustStockSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const result = await adjustStock.execute({
        businessId: bId,
        productId: request.body.productId,
        locationId: request.body.locationId,
        quantityAdjusted: request.body.quantityAdjusted,
        reason: request.body.reason,
        userId
      });
      return reply.code(201).send(result);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message || "Failed to adjust stock" });
    }
  });
}

// src/routes/v2/customers.ts
var import_zod12 = require("zod");
var import_validation12 = require("@app/validation");
var CreateCustomerSchema = import_zod12.z.object({
  name: import_zod12.z.string().min(1),
  phone: import_zod12.z.string().optional(),
  email: import_zod12.z.string().email().optional()
});
async function customers_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  fastify2.post("/", {
    schema: {
      tags: ["CRM"],
      response: { 400: import_validation12.ErrorSchema, 500: import_validation12.ErrorSchema },
      body: CreateCustomerSchema
    }
  }, async (request, reply) => {
    const businessId = request.user.businessId;
    try {
      const customer = await fastify2.registry.createCustomer.execute({
        businessId,
        ...request.body
      });
      return reply.code(201).send(customer);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: err.message || "Failed to create customer" });
    }
  });
}

// src/routes/v2/sessions.ts
var import_validation13 = require("@app/validation");
async function sessions_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { sessionRepo } = fastify2.registry;
  fastify2.post("/open", {
    schema: { tags: ["Sessions"], response: { 400: import_validation13.ErrorSchema, 401: import_validation13.ErrorSchema, 404: import_validation13.NotFoundErrorSchema, 409: import_validation13.ConflictErrorSchema, 500: import_validation13.ErrorSchema }, body: import_validation13.OpenSessionSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const session = await sessionRepo.openSession({
        businessId: bId,
        userId,
        openingCash: request.body.openingCash
      });
      return reply.code(201).send(session);
    } catch (err) {
      fastify2.log.error(err);
      if (err.message === "There is already an active session for this user.") {
        return reply.status(409).send({ error: err.message });
      }
      return reply.status(500).send({ error: "Failed to open session" });
    }
  });
  fastify2.get("/active", async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const session = await sessionRepo.getActiveSession(bId, userId);
      return session || null;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to get active session" });
    }
  });
  fastify2.get("/summary", async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const session = await sessionRepo.getActiveSession(bId, userId);
      if (!session) return reply.status(404).send({ error: "No active session found" });
      const summary = await sessionRepo.getSessionSummary(session.id);
      return summary;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to get session summary" });
    }
  });
  fastify2.post("/cash-io", {
    schema: { tags: ["Sessions"], response: { 400: import_validation13.ErrorSchema, 401: import_validation13.ErrorSchema, 404: import_validation13.NotFoundErrorSchema, 409: import_validation13.ConflictErrorSchema, 500: import_validation13.ErrorSchema }, body: import_validation13.CashInOutSchema }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const userId = request.user.userId;
    try {
      const session = await sessionRepo.getActiveSession(bId, userId);
      if (!session) return reply.status(400).send({ error: "No active session found" });
      await sessionRepo.recordCashInOut({
        sessionId: session.id,
        type: request.body.type,
        amount: request.body.amount,
        reason: request.body.reason
      });
      return reply.code(201).send({ message: "Cash operation recorded" });
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to record cash operation" });
    }
  });
  fastify2.post("/close", {
    schema: { tags: ["Sessions"], response: { 400: import_validation13.ErrorSchema, 401: import_validation13.ErrorSchema, 404: import_validation13.NotFoundErrorSchema, 409: import_validation13.ConflictErrorSchema, 500: import_validation13.ErrorSchema }, body: import_validation13.CloseSessionSchema }
  }, async (request, reply) => {
    try {
      const session = await sessionRepo.closeSession(
        request.body.sessionId,
        request.body.closingCash,
        request.body.closingNote
      );
      return session;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to close session" });
    }
  });
}

// src/routes/v2/dashboard.ts
async function dashboard_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { dashboardRepo } = fastify2.registry;
  fastify2.get("/", async (request, reply) => {
    const bId = request.user.businessId;
    try {
      const stats = await dashboardRepo.getStats(bId);
      return stats;
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch dashboard stats" });
    }
  });
}

// src/routes/v2/units.ts
var import_zod13 = require("zod");
var import_validation14 = require("@app/validation");
async function units_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { searchUnits, getUnit, createUnit, updateUnit, archiveUnit } = fastify2.registry;
  fastify2.get("/", {
    schema: {
      tags: ["Units"],
      response: { 400: import_validation14.ErrorSchema, 401: import_validation14.ErrorSchema, 500: import_validation14.ErrorSchema },
      querystring: import_zod13.z.object({
        q: import_zod13.z.string().optional()
      })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { q } = request.query;
    try {
      const units2 = await searchUnits.execute(bId, q);
      return { data: units2, total: units2.length };
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch units" });
    }
  });
  fastify2.get("/:id", {
    schema: {
      tags: ["Units"],
      response: { 400: import_validation14.ErrorSchema, 401: import_validation14.ErrorSchema, 404: import_validation14.NotFoundErrorSchema, 500: import_validation14.ErrorSchema },
      params: import_zod13.z.object({ id: import_zod13.z.coerce.number() })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { id } = request.params;
    try {
      const unit = await getUnit.execute(id, bId);
      return unit;
    } catch (err) {
      fastify2.log.error(err);
      if (err.message.includes("not found")) {
        return reply.status(404).send({ error: "Unit not found" });
      }
      return reply.status(500).send({ error: "Failed to fetch unit" });
    }
  });
  fastify2.post("/", {
    schema: {
      tags: ["Units"],
      response: { 400: import_validation14.ErrorSchema, 401: import_validation14.ErrorSchema, 409: import_validation14.ConflictErrorSchema, 500: import_validation14.ErrorSchema },
      body: import_validation14.CreateUnitSchema
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const uId = request.user.userId;
    try {
      const unit = await createUnit.execute(bId, uId, request.body);
      return reply.code(201).send(unit);
    } catch (err) {
      fastify2.log.error(err);
      return reply.status(500).send({ error: "Failed to create unit" });
    }
  });
  fastify2.put("/:id", {
    schema: {
      tags: ["Units"],
      response: { 400: import_validation14.ErrorSchema, 401: import_validation14.ErrorSchema, 404: import_validation14.NotFoundErrorSchema, 500: import_validation14.ErrorSchema },
      params: import_zod13.z.object({ id: import_zod13.z.coerce.number() }),
      body: import_validation14.UpdateUnitSchema
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const uId = request.user.userId;
    const { id } = request.params;
    try {
      const unit = await updateUnit.execute(id, bId, uId, request.body);
      return unit;
    } catch (err) {
      fastify2.log.error(err);
      if (err.message.includes("not found")) {
        return reply.status(404).send({ error: "Unit not found" });
      }
      return reply.status(500).send({ error: "Failed to update unit" });
    }
  });
  fastify2.delete("/:id", {
    schema: {
      tags: ["Units"],
      response: { 400: import_validation14.ErrorSchema, 401: import_validation14.ErrorSchema, 404: import_validation14.NotFoundErrorSchema, 500: import_validation14.ErrorSchema },
      params: import_zod13.z.object({ id: import_zod13.z.coerce.number() })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const uId = request.user.userId;
    const { id } = request.params;
    try {
      await archiveUnit.execute(id, bId, uId);
      return reply.code(204).send();
    } catch (err) {
      fastify2.log.error(err);
      if (err.message.includes("not found")) {
        return reply.status(404).send({ error: "Unit not found" });
      }
      return reply.status(500).send({ error: "Failed to archive unit" });
    }
  });
}

// src/routes/v2/categories.ts
var import_zod14 = require("zod");
var import_validation15 = require("@app/validation");
async function categories_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { searchCategories, getCategory, createCategory, updateCategory, archiveCategory } = fastify2.registry;
  fastify2.get("/", {
    schema: {
      querystring: import_zod14.z.object({ q: import_zod14.z.string().optional() })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { q } = request.query;
    try {
      const results = await searchCategories.execute(bId, q);
      return { data: results, total: results.length };
    } catch (err) {
      fastify2.log.error(err);
      return reply.code(500).send({ error: err.message });
    }
  });
  fastify2.get("/:id", {
    schema: {
      params: import_zod14.z.object({ id: import_zod14.z.coerce.number() })
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const { id } = request.params;
    try {
      const result = await getCategory.execute(id, bId);
      if (!result) return reply.code(404).send({ error: "Not found" });
      return result;
    } catch (err) {
      fastify2.log.error(err);
      return reply.code(500).send({ error: err.message });
    }
  });
  fastify2.post("/", {
    schema: {
      body: import_validation15.CreateCategorySchema,
      response: { 201: import_zod14.z.any(), 400: import_validation15.ErrorSchema }
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const uId = request.user.userId;
    try {
      const result = await createCategory.execute(bId, uId, request.body);
      return reply.code(201).send(result);
    } catch (err) {
      fastify2.log.error(err);
      return reply.code(400).send({ error: err.message });
    }
  });
  fastify2.put("/:id", {
    schema: {
      params: import_zod14.z.object({ id: import_zod14.z.coerce.number() }),
      body: import_validation15.UpdateCategorySchema,
      response: { 200: import_zod14.z.any(), 400: import_validation15.ErrorSchema }
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const uId = request.user.userId;
    const { id } = request.params;
    try {
      const result = await updateCategory.execute(id, bId, uId, request.body);
      return result;
    } catch (err) {
      fastify2.log.error(err);
      return reply.code(400).send({ error: err.message });
    }
  });
  fastify2.delete("/:id", {
    schema: {
      params: import_zod14.z.object({ id: import_zod14.z.coerce.number() }),
      response: { 204: import_zod14.z.any(), 400: import_validation15.ErrorSchema }
    }
  }, async (request, reply) => {
    const bId = request.user.businessId;
    const uId = request.user.userId;
    const { id } = request.params;
    try {
      await archiveCategory.execute(id, bId, uId);
      return reply.code(204).send();
    } catch (err) {
      fastify2.log.error(err);
      return reply.code(400).send({ error: err.message });
    }
  });
}

// src/routes/v2/brands.ts
var import_zod15 = require("zod");
var import_validation16 = require("@app/validation");
async function brands_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { searchBrands, getBrand, createBrand, updateBrand, archiveBrand } = fastify2.registry;
  fastify2.get("/", {
    schema: {
      tags: ["Brands"],
      summary: "Search brands",
      querystring: import_zod15.z.object({ search: import_zod15.z.string().optional() })
    }
  }, async (request, reply) => {
    const { search } = request.query;
    const results = await searchBrands.execute(request.user.businessId, search);
    return { data: results };
  });
  fastify2.get("/:id", {
    schema: {
      tags: ["Brands"],
      summary: "Get Brand by ID",
      params: import_zod15.z.object({ id: import_zod15.z.coerce.number() }),
      response: {
        200: import_zod15.z.any(),
        404: import_validation16.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      const result = await getBrand.execute(id, request.user.businessId);
      return { data: result };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
  fastify2.post("/", {
    schema: {
      tags: ["Brands"],
      summary: "Create Brand",
      body: import_validation16.CreateBrandSchema,
      response: {
        201: import_zod15.z.any(),
        409: import_validation16.ConflictErrorSchema
      }
    }
  }, async (request, reply) => {
    try {
      const result = await createBrand.execute(request.user.businessId, request.user.id, request.body);
      return reply.status(201).send({ data: result });
    } catch (e) {
      if (e.message.includes("already exists")) return reply.status(409).send({ error: e.message });
      throw e;
    }
  });
  fastify2.put("/:id", {
    schema: {
      tags: ["Brands"],
      summary: "Update Brand",
      params: import_zod15.z.object({ id: import_zod15.z.coerce.number() }),
      body: import_validation16.UpdateBrandSchema,
      response: {
        200: import_zod15.z.any(),
        404: import_validation16.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      const result = await updateBrand.execute(id, request.user.businessId, request.user.id, request.body);
      return { data: result };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
  fastify2.delete("/:id", {
    schema: {
      tags: ["Brands"],
      summary: "Archive Brand",
      params: import_zod15.z.object({ id: import_zod15.z.coerce.number() }),
      response: {
        200: import_zod15.z.object({ success: import_zod15.z.boolean() }),
        404: import_validation16.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      await archiveBrand.execute(id, request.user.businessId, request.user.id);
      return { success: true };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
}

// src/routes/v2/taxrates.ts
var import_zod16 = require("zod");
var import_validation17 = require("@app/validation");
async function taxrates_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { searchTaxRates, getTaxRate, createTaxRate, updateTaxRate, archiveTaxRate } = fastify2.registry;
  fastify2.get("/", {
    schema: {
      tags: ["TaxRates"],
      summary: "Search taxrates",
      querystring: import_zod16.z.object({ search: import_zod16.z.string().optional() })
    }
  }, async (request, reply) => {
    const { search } = request.query;
    const results = await searchTaxRates.execute(request.user.businessId, search);
    return { data: results };
  });
  fastify2.get("/:id", {
    schema: {
      tags: ["TaxRates"],
      summary: "Get TaxRate by ID",
      params: import_zod16.z.object({ id: import_zod16.z.coerce.number() }),
      response: {
        200: import_zod16.z.any(),
        404: import_validation17.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      const result = await getTaxRate.execute(id, request.user.businessId);
      return { data: result };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
  fastify2.post("/", {
    schema: {
      tags: ["TaxRates"],
      summary: "Create TaxRate",
      body: import_validation17.CreateTaxRateSchema,
      response: {
        201: import_zod16.z.any(),
        409: import_validation17.ConflictErrorSchema
      }
    }
  }, async (request, reply) => {
    try {
      const result = await createTaxRate.execute(request.user.businessId, request.user.id, request.body);
      return reply.status(201).send({ data: result });
    } catch (e) {
      if (e.message.includes("already exists")) return reply.status(409).send({ error: e.message });
      throw e;
    }
  });
  fastify2.put("/:id", {
    schema: {
      tags: ["TaxRates"],
      summary: "Update TaxRate",
      params: import_zod16.z.object({ id: import_zod16.z.coerce.number() }),
      body: import_validation17.UpdateTaxRateSchema,
      response: {
        200: import_zod16.z.any(),
        404: import_validation17.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      const result = await updateTaxRate.execute(id, request.user.businessId, request.user.id, request.body);
      return { data: result };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
  fastify2.delete("/:id", {
    schema: {
      tags: ["TaxRates"],
      summary: "Archive TaxRate",
      params: import_zod16.z.object({ id: import_zod16.z.coerce.number() }),
      response: {
        200: import_zod16.z.object({ success: import_zod16.z.boolean() }),
        404: import_validation17.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      await archiveTaxRate.execute(id, request.user.businessId, request.user.id);
      return { success: true };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
}

// src/routes/v2/pricelists.ts
var import_zod17 = require("zod");
var import_validation18 = require("@app/validation");
async function pricelists_default(fastify2) {
  fastify2.addHook("preHandler", verifyAuth);
  const { searchPriceLists, getPriceList, createPriceList, updatePriceList, archivePriceList } = fastify2.registry;
  fastify2.get("/", {
    schema: {
      tags: ["PriceLists"],
      summary: "Search pricelists",
      querystring: import_zod17.z.object({ search: import_zod17.z.string().optional() })
    }
  }, async (request, reply) => {
    const { search } = request.query;
    const results = await searchPriceLists.execute(request.user.businessId, search);
    return { data: results };
  });
  fastify2.get("/:id", {
    schema: {
      tags: ["PriceLists"],
      summary: "Get PriceList by ID",
      params: import_zod17.z.object({ id: import_zod17.z.coerce.number() }),
      response: {
        200: import_zod17.z.any(),
        404: import_validation18.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      const result = await getPriceList.execute(id, request.user.businessId);
      return { data: result };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
  fastify2.post("/", {
    schema: {
      tags: ["PriceLists"],
      summary: "Create PriceList",
      body: import_validation18.CreatePriceListSchema,
      response: {
        201: import_zod17.z.any(),
        409: import_validation18.ConflictErrorSchema
      }
    }
  }, async (request, reply) => {
    try {
      const result = await createPriceList.execute(request.user.businessId, request.user.id, request.body);
      return reply.status(201).send({ data: result });
    } catch (e) {
      if (e.message.includes("already exists")) return reply.status(409).send({ error: e.message });
      throw e;
    }
  });
  fastify2.put("/:id", {
    schema: {
      tags: ["PriceLists"],
      summary: "Update PriceList",
      params: import_zod17.z.object({ id: import_zod17.z.coerce.number() }),
      body: import_validation18.UpdatePriceListSchema,
      response: {
        200: import_zod17.z.any(),
        404: import_validation18.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      const result = await updatePriceList.execute(id, request.user.businessId, request.user.id, request.body);
      return { data: result };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
  fastify2.delete("/:id", {
    schema: {
      tags: ["PriceLists"],
      summary: "Archive PriceList",
      params: import_zod17.z.object({ id: import_zod17.z.coerce.number() }),
      response: {
        200: import_zod17.z.object({ success: import_zod17.z.boolean() }),
        404: import_validation18.NotFoundErrorSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    try {
      await archivePriceList.execute(id, request.user.businessId, request.user.id);
      return { success: true };
    } catch (e) {
      if (e.message.includes("not found")) return reply.status(404).send({ error: e.message });
      throw e;
    }
  });
}

// src/routes/v2/procurement.ts
var import_zod18 = require("zod");
async function procurement_default(fastify2) {
  const GRNRequestSchema = import_zod18.z.object({
    supplierId: import_zod18.z.number(),
    purchaseOrderId: import_zod18.z.number().nullable(),
    idempotencyKey: import_zod18.z.string().min(1),
    items: import_zod18.z.array(import_zod18.z.object({
      productId: import_zod18.z.number(),
      purchaseOrderItemId: import_zod18.z.number().nullable(),
      quantity: import_zod18.z.number().min(1e-3),
      unitCost: import_zod18.z.number().min(0)
    })).min(1),
    notes: import_zod18.z.string().optional()
  });
  fastify2.post(
    "/grn",
    {
      schema: {
        description: "Process a Goods Receipt Note (GRN) to receive inventory",
        tags: ["Procurement"],
        body: GRNRequestSchema,
        response: {
          201: import_zod18.z.object({
            id: import_zod18.z.number(),
            documentNumber: import_zod18.z.string(),
            status: import_zod18.z.string()
          })
        }
      }
    },
    async (request, reply) => {
      const businessId = request.user?.businessId || 1;
      const userId = request.user?.id || 1;
      const workflow = fastify2.registry.processGoodsReceiptWorkflow;
      const command = {
        businessId,
        userId,
        ...request.body
      };
      try {
        const grn = await workflow.execute(command);
        return reply.status(201).send({
          id: grn.id,
          documentNumber: grn.documentNumber,
          status: grn.status
        });
      } catch (error) {
        fastify2.log.error(error);
        return reply.status(400).send({ error: error.message || "Failed to process GRN" });
      }
    }
  );
}

// src/server.ts
var import_swagger = __toESM(require("@fastify/swagger"));
var import_swagger_ui = __toESM(require("@fastify/swagger-ui"));
var import_fastify_type_provider_zod2 = require("fastify-type-provider-zod");

// src/plugins/audit.ts
var import_fastify_plugin4 = __toESM(require_plugin());
var audit_default = (0, import_fastify_plugin4.default)(async (fastify2, opts) => {
  fastify2.addHook("onSend", async (request, reply, payload) => {
    const status = reply.statusCode;
    if (status === 401 || status === 403) {
      try {
        const teamRepo = fastify2.registry?.teamRepo;
        if (teamRepo) {
          const businessId = request.user?.businessId || 0;
          const userId = request.user?.userId || 0;
          const ip = request.ip || null;
          await teamRepo.logActivity(
            businessId,
            userId,
            status === 401 ? "auth_failure" : "permission_denied",
            "auth",
            null,
            { path: request.url, method: request.method, status },
            ip
          );
        }
      } catch (err) {
        fastify2.log.error("Failed to write audit log for auth failure", err);
      }
    }
    return payload;
  });
  fastify2.addHook("onSend", async (request, reply, payload) => {
    reply.header("x-trace-id", request.id);
    return payload;
  });
});

// src/server.ts
var fastify = (0, import_fastify.default)({
  logger: true
}).withTypeProvider();
fastify.setValidatorCompiler(import_fastify_type_provider_zod.validatorCompiler);
fastify.setSerializerCompiler(import_fastify_type_provider_zod.serializerCompiler);
fastify.register(import_cors.default, { origin: "*" });
fastify.register(db_default);
fastify.register(auth_default);
fastify.register(registry_default);
fastify.register(audit_default);
fastify.register(import_swagger.default, {
  openapi: {
    info: {
      title: "Custom POS API",
      description: "API documentation for Custom POS Retail OS",
      version: "2.0.0"
    },
    servers: [
      { url: "http://localhost:3001", description: "Local Development" }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  transform: import_fastify_type_provider_zod2.jsonSchemaTransform
});
fastify.register(import_swagger_ui.default, {
  routePrefix: "/v2/docs",
  uiConfig: {
    docExpansion: "list",
    deepLinking: false
  }
});
fastify.register(auth_default2, { prefix: "/v2/auth" });
fastify.register(sync_default, { prefix: "/v2/sync" });
fastify.register(team_default, { prefix: "/v2/team" });
fastify.register(supplier_default, { prefix: "/v2/supplier" });
fastify.register(settings_default, { prefix: "/v2/settings" });
fastify.register(returns_default, { prefix: "/v2/returns" });
fastify.register(reports_default, { prefix: "/v2/reports" });
fastify.register(invoices_default, { prefix: "/v2/invoices" });
fastify.register(expenses_default, { prefix: "/v2/expenses" });
fastify.register(products_default, { prefix: "/v2/products" });
fastify.register(sales_default, { prefix: "/v2/sales" });
fastify.register(inventory_default, { prefix: "/v2/inventory" });
fastify.register(customers_default, { prefix: "/v2/customers" });
fastify.register(sessions_default, { prefix: "/v2/sessions" });
fastify.register(dashboard_default, { prefix: "/v2/dashboard" });
fastify.register(units_default, { prefix: "/v2/units" });
fastify.register(categories_default, { prefix: "/v2/categories" });
fastify.register(brands_default, { prefix: "/v2/brands" });
fastify.register(taxrates_default, { prefix: "/v2/taxrates" });
fastify.register(pricelists_default, { prefix: "/v2/pricelists" });
fastify.register(procurement_default, { prefix: "/v2/procurement" });
var start = async () => {
  try {
    await fastify.listen({ port: 3001, host: "0.0.0.0" });
    fastify.log.info(`\u{1F680} Fastify API v2 running on port 3001`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();
