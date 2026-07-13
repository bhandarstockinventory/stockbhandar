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
  AuthenticateUserCommand: () => AuthenticateUserCommand,
  AuthenticateUserHandler: () => AuthenticateUserHandler,
  AuthenticationService: () => AuthenticationService,
  DeactivateUserCommand: () => DeactivateUserCommand,
  DeactivateUserHandler: () => DeactivateUserHandler,
  DuplicatePhoneException: () => DuplicatePhoneException,
  InMemorySessionRepository: () => InMemorySessionRepository,
  InactiveUserException: () => InactiveUserException,
  InvalidCredentialsException: () => InvalidCredentialsException,
  InvalidPasswordException: () => InvalidPasswordException,
  InvalidPhoneException: () => InvalidPhoneException,
  PasswordPolicy: () => PasswordPolicy,
  PhonePolicy: () => PhonePolicy,
  RegisterUserCommand: () => RegisterUserCommand,
  RegisterUserHandler: () => RegisterUserHandler,
  SessionCreated: () => SessionCreated,
  SessionRevoked: () => SessionRevoked,
  User: () => User,
  UserDeactivated: () => UserDeactivated,
  UserRegistered: () => UserRegistered,
  UserRoleUpdated: () => UserRoleUpdated,
  UserSession: () => UserSession
});
module.exports = __toCommonJS(index_exports);

// src/events/UserEvents.ts
var import_shared = require("@app/shared");
var UserRegistered = class extends import_shared.DomainEvent {
  constructor(id, tenantId, businessId, name, phone, email, role) {
    super("UserRegistered", id, crypto.randomUUID());
    this.tenantId = tenantId;
    this.businessId = businessId;
    this.name = name;
    this.phone = phone;
    this.email = email;
    this.role = role;
  }
  tenantId;
  businessId;
  name;
  phone;
  email;
  role;
};
var UserDeactivated = class extends import_shared.DomainEvent {
  constructor(id, tenantId) {
    super("UserDeactivated", id, crypto.randomUUID());
    this.tenantId = tenantId;
  }
  tenantId;
};
var UserRoleUpdated = class extends import_shared.DomainEvent {
  constructor(id, tenantId, role) {
    super("UserRoleUpdated", id, crypto.randomUUID());
    this.tenantId = tenantId;
    this.role = role;
  }
  tenantId;
  role;
};
var SessionCreated = class extends import_shared.DomainEvent {
  constructor(id, userId, tenantId) {
    super("SessionCreated", id, crypto.randomUUID());
    this.userId = userId;
    this.tenantId = tenantId;
  }
  userId;
  tenantId;
};
var SessionRevoked = class extends import_shared.DomainEvent {
  constructor(id, userId, tenantId) {
    super("SessionRevoked", id, crypto.randomUUID());
    this.userId = userId;
    this.tenantId = tenantId;
  }
  userId;
  tenantId;
};

// src/domain/User.ts
var User = class _User {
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
  serverId;
  _domainEvents = [];
  tenantId() {
    return this._state.tenantId;
  }
  businessId() {
    return this._state.businessId;
  }
  name() {
    return this._state.name;
  }
  phone() {
    return this._state.phone;
  }
  email() {
    return this._state.email;
  }
  passwordHash() {
    return this._state.passwordHash;
  }
  role() {
    return this._state.role;
  }
  isActive() {
    return this._state.isActive;
  }
  static register(id, tenantId, businessId, name, phone, email, passwordHash, role, createdAt) {
    const user = new _User(id, 1, false, createdAt, createdAt, {
      tenantId,
      businessId,
      name,
      phone,
      email,
      passwordHash,
      role,
      isActive: true
    });
    user._domainEvents.push(new UserRegistered(id, tenantId, businessId, name, phone, email, role.value));
    return user;
  }
  deactivate() {
    this._state = { ...this._state, isActive: false };
    this.version++;
    this._domainEvents.push(new UserDeactivated(this.id, this._state.tenantId));
  }
  changeRole(newRole) {
    this._state = { ...this._state, role: newRole };
    this.version++;
    this._domainEvents.push(new UserRoleUpdated(this.id, this._state.tenantId, newRole.value));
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

// src/domain/UserSession.ts
var UserSession = class _UserSession {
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
  userId() {
    return this._state.userId;
  }
  tenantId() {
    return this._state.tenantId;
  }
  businessId() {
    return this._state.businessId;
  }
  role() {
    return this._state.role;
  }
  expiresAt() {
    return this._state.expiresAt;
  }
  isRevoked() {
    return this._state.isRevoked;
  }
  static create(id, userId, tenantId, businessId, role, expiresAt, createdAt) {
    const session = new _UserSession(id, 1, false, createdAt, createdAt, {
      userId,
      tenantId,
      businessId,
      role,
      expiresAt,
      isRevoked: false
    });
    session._domainEvents.push(new SessionCreated(id, userId, tenantId));
    return session;
  }
  revoke() {
    this._state = { ...this._state, isRevoked: true };
    this.version++;
    this._domainEvents.push(new SessionRevoked(this.id, this._state.userId, this._state.tenantId));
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

// src/exceptions/Exceptions.ts
var import_shared2 = require("@app/shared");
var DuplicatePhoneException = class extends import_shared2.DomainError {
  constructor(phone) {
    super(`Phone number ${phone} is already registered.`, "DUPLICATE_PHONE");
  }
};
var InvalidCredentialsException = class extends import_shared2.DomainError {
  constructor() {
    super("Invalid credentials.", "INVALID_CREDENTIALS");
  }
};
var InactiveUserException = class extends import_shared2.DomainError {
  constructor(userId) {
    super(`User ${userId} is inactive.`, "INACTIVE_USER");
  }
};
var InvalidPasswordException = class extends import_shared2.DomainError {
  constructor(message) {
    super(message, "INVALID_PASSWORD");
  }
};
var InvalidPhoneException = class extends import_shared2.DomainError {
  constructor(message) {
    super(message, "INVALID_PHONE");
  }
};

// src/policies/PasswordPolicy.ts
var PasswordPolicy = class {
  static validate(password) {
    if (!password || password.length < 6) {
      throw new InvalidPasswordException("Password must contain at least 6 characters.");
    }
  }
};

// src/policies/PhonePolicy.ts
var PhonePolicy = class {
  static validate(phone) {
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      throw new InvalidPhoneException("Invalid phone number format.");
    }
  }
};

// src/repositories/InMemorySessionRepository.ts
var InMemorySessionRepository = class {
  sessions = /* @__PURE__ */ new Map();
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0) {
      const existing = this.sessions.get(aggregate.id);
      if (existing && existing.version !== expectedVersion) {
        throw new Error("ConcurrencyException");
      }
    }
    this.sessions.set(aggregate.id, aggregate);
  }
  async findById(id) {
    return this.sessions.get(id) || null;
  }
  async exists(id) {
    return this.sessions.has(id);
  }
  async delete(id, tx) {
    this.sessions.delete(id);
  }
  async findByUserId(userId) {
    const list = [];
    for (const session of this.sessions.values()) {
      if (session.userId() === userId) {
        list.push(session);
      }
    }
    return list;
  }
  async findMatching(specification, sort, page) {
    let list = Array.from(this.sessions.values());
    const filterFn = (item) => {
      const expr = specification.toExpression();
      const evaluate = (e) => {
        if (e.operator === "AND") return evaluate(e.left) && evaluate(e.right);
        if (e.operator === "OR") return evaluate(e.left) || evaluate(e.right);
        if (e.operator === "NOT") return !evaluate(e.left);
        const val = item[e.field];
        if (e.operator === "EQ") return val === e.value;
        if (e.operator === "NEQ") return val !== e.value;
        return false;
      };
      return evaluate(expr);
    };
    list = list.filter(filterFn);
    return list;
  }
  async *stream(specification, sort) {
    const results = await this.findMatching(specification, sort);
    for (const r of results) {
      yield r;
    }
  }
  async count(specification) {
    const results = await this.findMatching(specification);
    return results.length;
  }
};

// src/application/AuthenticationService.ts
var AuthenticationService = class {
  constructor(userRepo, sessionRepo, hasher, clock, idGenerator, uow) {
    this.userRepo = userRepo;
    this.sessionRepo = sessionRepo;
    this.hasher = hasher;
    this.clock = clock;
    this.idGenerator = idGenerator;
    this.uow = uow;
  }
  userRepo;
  sessionRepo;
  hasher;
  clock;
  idGenerator;
  uow;
  async authenticate(phone, password, tenantId) {
    const user = await this.userRepo.findByPhone(phone, tenantId);
    if (!user) throw new InvalidCredentialsException();
    if (!user.isActive()) throw new InactiveUserException(user.id);
    const valid = await this.hasher.verify(password, user.passwordHash());
    if (!valid) throw new InvalidCredentialsException();
    return this.uow.execute(async (tx) => {
      const sessionId = this.idGenerator.generateUuid();
      const expiresAt = this.clock.currentTime().getTime() + 24 * 60 * 60 * 1e3;
      const session = UserSession.create(
        sessionId,
        user.id,
        user.tenantId(),
        user.businessId(),
        user.role().value,
        expiresAt,
        this.clock.currentTime().getTime()
      );
      await this.sessionRepo.save(session, void 0, tx);
      return {
        sessionId: session.id,
        userId: session.userId(),
        tenantId: session.tenantId(),
        businessId: session.businessId(),
        role: session.role(),
        expiresAt: session.expiresAt()
      };
    });
  }
};

// src/application/RegisterUser.ts
var import_shared3 = require("@app/shared");
var RegisterUserCommand = class {
  constructor(payload, metadata) {
    this.payload = payload;
    this.metadata = metadata;
  }
  payload;
  metadata;
  type = "RegisterUserCommand";
  timestamp = /* @__PURE__ */ new Date();
};
var RegisterUserHandler = class {
  constructor(userRepo, hasher, clock, idGenerator, uow) {
    this.userRepo = userRepo;
    this.hasher = hasher;
    this.clock = clock;
    this.idGenerator = idGenerator;
    this.uow = uow;
  }
  userRepo;
  hasher;
  clock;
  idGenerator;
  uow;
  async execute(command) {
    const { id, tenantId, businessId, name, phone, email, password, role } = command.payload;
    PhonePolicy.validate(phone);
    PasswordPolicy.validate(password);
    const existing = await this.userRepo.findByPhone(phone, tenantId);
    if (existing) {
      throw new DuplicatePhoneException(phone);
    }
    await this.uow.execute(async (tx) => {
      const passwordHash = await this.hasher.hash(password);
      const user = User.register(
        id,
        tenantId,
        businessId,
        name,
        phone,
        email,
        passwordHash,
        new import_shared3.Role(role),
        this.clock.currentTime().getTime()
      );
      await this.userRepo.save(user, void 0, tx);
    });
  }
};

// src/application/AuthenticateUser.ts
var AuthenticateUserCommand = class {
  constructor(payload, metadata) {
    this.payload = payload;
    this.metadata = metadata;
  }
  payload;
  metadata;
  type = "AuthenticateUserCommand";
  timestamp = /* @__PURE__ */ new Date();
};
var AuthenticateUserHandler = class {
  constructor(authService) {
    this.authService = authService;
  }
  authService;
  async execute(command) {
    const { phone, password, tenantId } = command.payload;
    return this.authService.authenticate(phone, password, tenantId);
  }
};

// src/application/DeactivateUser.ts
var DeactivateUserCommand = class {
  constructor(payload, metadata) {
    this.payload = payload;
    this.metadata = metadata;
  }
  payload;
  metadata;
  type = "DeactivateUserCommand";
  timestamp = /* @__PURE__ */ new Date();
};
var DeactivateUserHandler = class {
  constructor(userRepo, sessionRepo, uow) {
    this.userRepo = userRepo;
    this.sessionRepo = sessionRepo;
    this.uow = uow;
  }
  userRepo;
  sessionRepo;
  uow;
  async execute(command) {
    const { userId, tenantId } = command.payload;
    const user = await this.userRepo.findById(userId);
    if (!user || user.tenantId() !== tenantId) {
      throw new Error(`NotFoundException: User ${userId} not found under tenant.`);
    }
    await this.uow.execute(async (tx) => {
      user.deactivate();
      await this.userRepo.save(user, void 0, tx);
      const sessions = await this.sessionRepo.findByUserId(userId);
      for (const session of sessions) {
        session.revoke();
        await this.sessionRepo.save(session, void 0, tx);
      }
    });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AuthenticateUserCommand,
  AuthenticateUserHandler,
  AuthenticationService,
  DeactivateUserCommand,
  DeactivateUserHandler,
  DuplicatePhoneException,
  InMemorySessionRepository,
  InactiveUserException,
  InvalidCredentialsException,
  InvalidPasswordException,
  InvalidPhoneException,
  PasswordPolicy,
  PhonePolicy,
  RegisterUserCommand,
  RegisterUserHandler,
  SessionCreated,
  SessionRevoked,
  User,
  UserDeactivated,
  UserRegistered,
  UserRoleUpdated,
  UserSession
});
