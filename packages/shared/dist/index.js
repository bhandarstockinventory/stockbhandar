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
  Address: () => Address,
  AggregateRoot: () => AggregateRoot,
  DateUtils: () => DateUtils,
  DomainError: () => DomainError,
  DomainEvent: () => DomainEvent,
  Email: () => Email,
  Entity: () => Entity,
  FeatureKey: () => FeatureKey,
  GSTIN: () => GSTIN,
  HSNCode: () => HSNCode,
  Maybe: () => Maybe,
  Money: () => Money,
  Percentage: () => Percentage,
  Permission: () => Permission,
  Phone: () => Phone,
  Quantity: () => Quantity,
  Result: () => Result,
  Role: () => Role,
  SequenceKey: () => SequenceKey,
  SettingKey: () => SettingKey,
  UuidUtils: () => UuidUtils,
  ValueObject: () => ValueObject
});
module.exports = __toCommonJS(index_exports);

// src/ddd/Entity.ts
var Entity = class {
  constructor(id) {
    this.id = id;
    if (id === null || id === void 0) {
      throw new Error("Entity ID cannot be null or undefined");
    }
  }
  id;
  equals(other) {
    if (other === null || other === void 0) {
      return false;
    }
    if (this === other) {
      return true;
    }
    if (Object.getPrototypeOf(this) !== Object.getPrototypeOf(other)) {
      return false;
    }
    return this.id === other.id;
  }
};

// src/ddd/AggregateRoot.ts
var AggregateRoot = class extends Entity {
  _domainEvents = [];
  constructor(id) {
    super(id);
  }
  get domainEvents() {
    return this._domainEvents;
  }
  addDomainEvent(event) {
    this._domainEvents.push(event);
  }
  clearDomainEvents() {
    this._domainEvents = [];
  }
};

// src/ddd/ValueObject.ts
var ValueObject = class _ValueObject {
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

// src/ddd/DomainError.ts
var DomainError = class extends Error {
  constructor(code, message, metadata) {
    super(message);
    this.code = code;
    this.metadata = metadata;
    if (!code || code.trim() === "") {
      throw new Error("DomainError code cannot be empty");
    }
    if (!message || message.trim() === "") {
      throw new Error("DomainError message cannot be empty");
    }
    this.name = "DomainError";
    Object.setPrototypeOf(this, new.target.prototype);
    Object.freeze(this);
  }
  code;
  metadata;
};

// src/functional/Result.ts
var Result = class _Result {
  constructor(_isSuccess, _value, _error) {
    this._isSuccess = _isSuccess;
    this._value = _value;
    this._error = _error;
    if (_isSuccess && _error !== void 0) {
      throw new Error("InvalidOperation: A successful result cannot contain an error.");
    }
    if (!_isSuccess && _error === void 0) {
      throw new Error("InvalidOperation: A failed result must contain an error.");
    }
    Object.freeze(this);
  }
  _isSuccess;
  _value;
  _error;
  get isSuccess() {
    return this._isSuccess;
  }
  get isFailure() {
    return !this._isSuccess;
  }
  get value() {
    if (!this._isSuccess) {
      throw new Error(`Cannot retrieve value from a failed result. Error: ${this._error?.message}`);
    }
    return this._value;
  }
  get error() {
    if (this._isSuccess) {
      throw new Error("Cannot retrieve error from a successful result.");
    }
    return this._error;
  }
  static ok(value) {
    return new _Result(true, value, void 0);
  }
  static fail(error) {
    const domainError = error instanceof DomainError ? error : typeof error === "string" ? new DomainError("ERROR", error) : new DomainError(error.code, error.message);
    return new _Result(false, void 0, domainError);
  }
  map(f) {
    if (this.isFailure) {
      return _Result.fail(this.error);
    }
    return _Result.ok(f(this.value));
  }
  flatMap(f) {
    if (this.isFailure) {
      return _Result.fail(this.error);
    }
    return f(this.value);
  }
  static combine(results) {
    for (const result of results) {
      if (result.isFailure) return _Result.fail(result.error);
    }
    return _Result.ok(void 0);
  }
};

// src/functional/Maybe.ts
var Maybe = class _Maybe {
  constructor(_hasValue, _value) {
    this._hasValue = _hasValue;
    this._value = _value;
    Object.freeze(this);
  }
  _hasValue;
  _value;
  get hasValue() {
    return this._hasValue;
  }
  get hasNoValue() {
    return !this._hasValue;
  }
  get value() {
    if (!this._hasValue) {
      throw new Error("Cannot retrieve value from a None Maybe.");
    }
    return this._value;
  }
  static some(value) {
    if (value === null || value === void 0) {
      throw new Error("Maybe.some cannot accept null or undefined. Use Maybe.none() or Maybe.from()");
    }
    return new _Maybe(true, value);
  }
  static none() {
    return new _Maybe(false, void 0);
  }
  static from(value) {
    if (value === null || value === void 0) {
      return _Maybe.none();
    }
    return _Maybe.some(value);
  }
  map(f) {
    if (this.hasNoValue) {
      return _Maybe.none();
    }
    return _Maybe.some(f(this.value));
  }
  flatMap(f) {
    if (this.hasNoValue) {
      return _Maybe.none();
    }
    return f(this.value);
  }
  getOrElse(defaultValue) {
    return this._hasValue ? this._value : defaultValue;
  }
};

// src/messaging/DomainEvent.ts
var DomainEvent = class {
  constructor(eventName, aggregateId, id, timestamp = /* @__PURE__ */ new Date(), metadata = {
    eventId: id,
    aggregateId,
    aggregateType: "Unknown",
    aggregateVersion: 1,
    correlationId: id,
    causationId: id,
    timestamp: timestamp.getTime()
  }) {
    this.eventName = eventName;
    this.aggregateId = aggregateId;
    this.id = id;
    this.timestamp = timestamp;
    this.metadata = metadata;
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
  eventName;
  aggregateId;
  id;
  timestamp;
  metadata;
  get eventId() {
    return this.id;
  }
  get occurredAt() {
    return this.timestamp;
  }
  get type() {
    return this.eventName;
  }
  // Initialized to self for backward compatibility with legacy .payload property queries
  payload = this;
};

// src/primitives/Money.ts
var Money = class _Money extends ValueObject {
  amount;
  // Stored as integer cents/lowest unit
  currency;
  precision;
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

// src/primitives/Quantity.ts
var Quantity = class _Quantity extends ValueObject {
  amount;
  unit;
  precision;
  constructor(amount, unit = "pcs", precision = 0) {
    super();
    if (!Number.isInteger(amount)) {
      throw new Error("Quantity amount must be represented as an integer based on the precision factor.");
    }
    this.amount = amount;
    this.unit = unit;
    this.precision = precision;
    Object.freeze(this);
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
  equals(other) {
    if (!other) return false;
    return this.amount === other.amount && this.unit === other.unit && this.precision === other.precision;
  }
};

// src/primitives/Percentage.ts
var Percentage = class extends ValueObject {
  rate;
  // e.g. 18.00 for 18%
  constructor(rate) {
    super();
    if (rate < 0) {
      throw new Error("Percentage rate cannot be negative");
    }
    this.rate = rate;
    Object.freeze(this);
  }
  applyTo(money) {
    const fraction = this.rate / 100;
    return money.multiply(fraction);
  }
  equals(other) {
    if (!other) return false;
    return this.rate === other.rate;
  }
};

// src/primitives/Contact.ts
var import_zod = require("zod");
var Address = class extends ValueObject {
  street;
  city;
  state;
  postalCode;
  country;
  constructor(street, city, state, postalCode, country = "India") {
    super();
    if (!street || street.trim() === "") throw new Error("Street cannot be empty");
    if (!city || city.trim() === "") throw new Error("City cannot be empty");
    if (!state || state.trim() === "") throw new Error("State cannot be empty");
    if (!postalCode || postalCode.trim() === "") throw new Error("Postal code cannot be empty");
    this.street = street.trim();
    this.city = city.trim();
    this.state = state.trim();
    this.postalCode = postalCode.trim();
    this.country = country.trim();
    Object.freeze(this);
  }
};
var Email = class extends ValueObject {
  value;
  constructor(value) {
    super();
    const result = import_zod.z.string().email().safeParse(value);
    if (!result.success) {
      throw new Error(`Invalid email address: ${value}`);
    }
    this.value = value.toLowerCase().trim();
    Object.freeze(this);
  }
};
var Phone = class extends ValueObject {
  value;
  constructor(value) {
    super();
    const clean = value.replace(/[\s\-\(\)]/g, "");
    const result = import_zod.z.string().regex(/^\+?[1-9]\d{6,14}$|^[0-9]{10}$/).safeParse(clean);
    if (!result.success) {
      throw new Error(`Invalid phone number: ${value}`);
    }
    this.value = clean;
    Object.freeze(this);
  }
};
var GSTIN = class extends ValueObject {
  value;
  constructor(value) {
    super();
    const clean = value.toUpperCase().trim();
    const result = import_zod.z.string().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/).safeParse(clean);
    if (!result.success) {
      throw new Error(`Invalid GSTIN format: ${value}`);
    }
    this.value = clean;
    Object.freeze(this);
  }
};
var HSNCode = class extends ValueObject {
  value;
  constructor(value) {
    super();
    const clean = value.trim();
    const result = import_zod.z.string().regex(/^\d{2,8}$/).safeParse(clean);
    if (!result.success) {
      throw new Error(`Invalid HSN Code format: ${value}`);
    }
    this.value = clean;
    Object.freeze(this);
  }
};

// src/utils/UuidUtils.ts
var UuidUtils = class {
  static generate() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === "x" ? r : r & 3 | 8;
      return v.toString(16);
    });
  }
  static isValid(uuid) {
    const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return regex.test(uuid);
  }
};

// src/utils/DateUtils.ts
var DateUtils = class {
  static toUtc(date) {
    return new Date(date.getTime() + date.getTimezoneOffset() * 6e4);
  }
  static nowUtc() {
    const now = /* @__PURE__ */ new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 6e4);
  }
  static isValid(date) {
    return date instanceof Date && !isNaN(date.getTime());
  }
  static addDays(date, days) {
    const copy = new Date(date.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
  }
};

// src/value-objects/Permission.ts
var Permission = class extends ValueObject {
  constructor(value) {
    super();
    this.value = value;
    if (!/^[a-z0-9_-]+:[a-z0-9_*-]+$/.test(value)) {
      throw new Error(`Invalid Permission format: ${value}`);
    }
  }
  value;
  *getEqualityProperties() {
    yield this.value;
  }
};

// src/value-objects/Role.ts
var Role = class extends ValueObject {
  constructor(value) {
    super();
    this.value = value;
    if (!/^[A-Z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid Role format: ${value}`);
    }
  }
  value;
  *getEqualityProperties() {
    yield this.value;
  }
};

// src/value-objects/Keys.ts
var FeatureKey = class extends ValueObject {
  constructor(value) {
    super();
    this.value = value;
    if (!/^[a-z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid FeatureKey format: ${value}`);
    }
  }
  value;
  *getEqualityProperties() {
    yield this.value;
  }
};
var SettingKey = class extends ValueObject {
  constructor(value) {
    super();
    this.value = value;
    if (!/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(value)) {
      throw new Error(`Invalid SettingKey format: ${value}`);
    }
  }
  value;
  *getEqualityProperties() {
    yield this.value;
  }
};
var SequenceKey = class extends ValueObject {
  constructor(value) {
    super();
    this.value = value;
    if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid SequenceKey format: ${value}`);
    }
  }
  value;
  *getEqualityProperties() {
    yield this.value;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Address,
  AggregateRoot,
  DateUtils,
  DomainError,
  DomainEvent,
  Email,
  Entity,
  FeatureKey,
  GSTIN,
  HSNCode,
  Maybe,
  Money,
  Percentage,
  Permission,
  Phone,
  Quantity,
  Result,
  Role,
  SequenceKey,
  SettingKey,
  UuidUtils,
  ValueObject
});
