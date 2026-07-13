import { describe, it, expect } from 'vitest';
import { 
  InMemoryEventStore, 
  InMemoryOutbox, 
  InMemoryUnitOfWork, 
  Pbkdf2PasswordHasher, 
  MockClock, 
  MockIdGenerator, 
  FieldSpecification
} from '@app/platform';
import { Role } from '@app/shared';
import { 
  User, 
  UserSession, 
  RegisterUserCommand, 
  RegisterUserHandler, 
  AuthenticateUserCommand, 
  AuthenticateUserHandler, 
  DeactivateUserCommand, 
  DeactivateUserHandler, 
  AuthenticationService,
  DuplicatePhoneException,
  InvalidCredentialsException,
  InactiveUserException,
  InvalidPasswordException,
  InvalidPhoneException,
  UserRegistered,
  UserDeactivated,
  SessionCreated,
  SessionRevoked
} from '../index';
import { PostgresRepository } from '@app/repositories';

// --- InMemoryUserRepository Mocking ---
class InMemoryUserRepository {
  private readonly users = new Map<string, User>();
  public metadata = {
    tableName: 'users',
    aggregateName: 'User',
    schemaVersion: 1,
    indexes: ['id', 'tenant_id', 'business_id', 'phone', 'is_active', 'role'],
    capabilities: {
      softDelete: true,
      tenantIsolation: true,
      optimisticConcurrency: true,
      auditLog: true
    }
  };

  constructor(
    private readonly eventStore: InMemoryEventStore,
    private readonly outbox: InMemoryOutbox
  ) {}

  async save(aggregate: User, expectedVersion?: number, tx?: any): Promise<void> {
    if (expectedVersion !== undefined && aggregate.version !== expectedVersion) {
      throw new Error('ConcurrencyException');
    }
    this.users.set(aggregate.id, aggregate);

    // Mimic the PostgresRepository auto-outboxing behavior
    const events = aggregate.getDomainEvents();
    if (events.length > 0) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: (e as any).tenantId || aggregate.tenantId() || 'global',
        aggregateId: e.aggregateId,
        aggregateType: this.metadata.aggregateName,
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map(e => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: 'PENDING',
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user && !user.isDeleted ? user : null;
  }

  async exists(id: string): Promise<boolean> {
    return this.users.has(id);
  }

  async delete(id: string, tx?: any): Promise<void> {
    this.users.delete(id);
  }

  async findByPhone(phone: string, tenantId: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.phone() === phone && user.tenantId() === tenantId) {
        return user;
      }
    }
    return null;
  }

  async findMatching(specification: any, sort?: any, page?: any): Promise<User[]> {
    return Array.from(this.users.values());
  }
  async *stream(specification: any, sort?: any) {
    for (const u of this.users.values()) {
      yield u;
    }
  }
  async count(specification: any) {
    return this.users.size;
  }
}

// --- InMemorySessionRepository Mocking ---
class InMemorySessionRepository {
  private readonly sessions = new Map<string, UserSession>();
  public metadata = {
    tableName: 'sessions',
    aggregateName: 'UserSession',
    schemaVersion: 1,
    indexes: ['id', 'user_id', 'tenant_id'],
    capabilities: {
      softDelete: false,
      tenantIsolation: true,
      optimisticConcurrency: false,
      auditLog: false
    }
  };

  constructor(
    private readonly eventStore: InMemoryEventStore,
    private readonly outbox: InMemoryOutbox
  ) {}

  async save(aggregate: UserSession, expectedVersion?: number, tx?: any): Promise<void> {
    this.sessions.set(aggregate.id, aggregate);

    const events = aggregate.getDomainEvents();
    if (events.length > 0) {
      const storedEvents = events.map(e => ({
        id: e.id,
        tenantId: (e as any).tenantId || aggregate.tenantId() || 'global',
        aggregateId: e.aggregateId,
        aggregateType: this.metadata.aggregateName,
        version: aggregate.version,
        eventType: e.type,
        payload: e.payload,
        metadata: e.metadata || {},
        occurredAt: e.occurredAt?.getTime() || Date.now()
      }));
      await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
      await this.outbox.appendMessages(events.map(e => ({
        id: e.id,
        eventId: e.id,
        eventType: e.type,
        aggregateId: e.aggregateId,
        payload: e.payload,
        metadata: e.metadata || {},
        state: 'PENDING',
        retryCount: 0,
        createdAt: Date.now()
      })), tx);
      aggregate.clearDomainEvents();
    }
  }

  async findById(id: string): Promise<UserSession | null> {
    return this.sessions.get(id) || null;
  }

  async findByUserId(userId: string): Promise<UserSession[]> {
    return Array.from(this.sessions.values()).filter(s => s.userId() === userId);
  }

  async delete(id: string, tx?: any): Promise<void> {
    this.sessions.delete(id);
  }
  async exists(id: string): Promise<boolean> {
    return this.sessions.has(id);
  }
  async findMatching(specification: any, sort?: any, page?: any): Promise<UserSession[]> {
    return Array.from(this.sessions.values());
  }
  async *stream(specification: any, sort?: any) {
    for (const s of this.sessions.values()) {
      yield s;
    }
  }
  async count(specification: any): Promise<number> {
    return this.sessions.size;
  }
}

describe('Identity Bounded Context (Step 3) Certification', () => {

  function setup() {
    const eventStore = new InMemoryEventStore();
    const outbox = new InMemoryOutbox();
    const uow = new InMemoryUnitOfWork(eventStore, outbox);
    const hasher = new Pbkdf2PasswordHasher();
    const clock = new MockClock(new Date('2026-07-14T00:00:00Z'));
    const idGenerator = new MockIdGenerator();
    
    const userRepo = new InMemoryUserRepository(eventStore, outbox);
    const sessionRepo = new InMemorySessionRepository(eventStore, outbox);

    const authService = new AuthenticationService(
      userRepo,
      sessionRepo,
      hasher,
      clock,
      idGenerator,
      uow
    );

    const registerHandler = new RegisterUserHandler(userRepo, hasher, clock, idGenerator, uow);
    const authenticateHandler = new AuthenticateUserHandler(authService);
    const deactivateHandler = new DeactivateUserHandler(userRepo, sessionRepo, uow);

    return {
      eventStore,
      outbox,
      uow,
      hasher,
      clock,
      idGenerator,
      userRepo,
      sessionRepo,
      authService,
      registerHandler,
      authenticateHandler,
      deactivateHandler
    };
  }

  it('Scenario 1: Custom exceptions on password and phone policy breaches', async () => {
    const { registerHandler } = setup();

    // Invalid phone check
    const badPhoneCommand = new RegisterUserCommand({
      id: 'user-1',
      tenantId: 'tenant-1',
      businessId: 'business-1',
      name: 'Alice',
      phone: '123-abc', // Invalid
      email: 'alice@test.com',
      password: 'validpassword123',
      role: 'CASHIER'
    });
    await expect(registerHandler.execute(badPhoneCommand)).rejects.toThrow(InvalidPhoneException);

    // Weak password check
    const weakPassCommand = new RegisterUserCommand({
      id: 'user-1',
      tenantId: 'tenant-1',
      businessId: 'business-1',
      name: 'Alice',
      phone: '+919999999999',
      email: 'alice@test.com',
      password: '123', // Too short
      role: 'CASHIER'
    });
    await expect(registerHandler.execute(weakPassCommand)).rejects.toThrow(InvalidPasswordException);
  });

  it('Scenario 2: Complete User Registration, Login, Deactivation, and Session Revocation Pipeline', async () => {
    const { 
      eventStore, 
      outbox, 
      registerHandler, 
      authenticateHandler, 
      deactivateHandler, 
      userRepo, 
      sessionRepo 
    } = setup();

    const tenantId = 'tenant-1';
    const businessId = 'business-1';

    // 1. Register User
    const regCommand = new RegisterUserCommand({
      id: 'user-1',
      tenantId,
      businessId,
      name: 'Alice Cooper',
      phone: '+919999999999',
      email: 'alice@cooper.com',
      password: 'securepassword123',
      role: 'CASHIER'
    });
    await registerHandler.execute(regCommand);

    // Verify aggregate saved
    const user = await userRepo.findById('user-1');
    expect(user).not.toBeNull();
    expect(user?.name()).toBe('Alice Cooper');
    expect(user?.role().value).toBe('CASHIER');
    expect(user?.version).toBe(1);

    // Verify domain event registered in outbox/eventStore
    const allEvents = await eventStore.getAllEvents();
    expect(allEvents.length).toBe(1);
    expect(allEvents[0].eventType).toBe('UserRegistered');

    const pendingMsgs = await outbox.getPendingMessages();
    expect(pendingMsgs.length).toBe(1);
    expect(pendingMsgs[0].eventType).toBe('UserRegistered');

    // 2. Authenticate User (Success)
    const loginCommand = new AuthenticateUserCommand({
      phone: '+919999999999',
      password: 'securepassword123',
      tenantId
    });
    const sessionDto = await authenticateHandler.execute(loginCommand);

    expect(sessionDto.userId).toBe('user-1');
    expect(sessionDto.role).toBe('CASHIER');
    expect(sessionDto.sessionId).not.toBeNull();

    // Verify session aggregate saved
    const session = await sessionRepo.findById(sessionDto.sessionId);
    expect(session).not.toBeNull();
    expect(session?.isRevoked()).toBe(false);

    // Verify SessionCreated event was outboxed
    const eventsAfterLogin = await eventStore.getAllEvents();
    expect(eventsAfterLogin.length).toBe(2);
    expect(eventsAfterLogin[1].eventType).toBe('SessionCreated');

    // 3. Deactivate User
    const deactivateCmd = new DeactivateUserCommand({
      userId: 'user-1',
      tenantId
    });
    await deactivateHandler.execute(deactivateCmd);

    // Verify user deactivated and version bumped
    const deactivatedUser = await userRepo.findById('user-1');
    expect(deactivatedUser?.isActive()).toBe(false);
    expect(deactivatedUser?.version).toBe(2); // 1 -> 2

    // Verify session was revoked and version bumped
    const revokedSession = await sessionRepo.findById(sessionDto.sessionId);
    expect(revokedSession?.isRevoked()).toBe(true);
    expect(revokedSession?.version).toBe(2);

    // Verify events outboxed
    const finalEvents = await eventStore.getAllEvents();
    expect(finalEvents.length).toBe(4); // UserRegistered + SessionCreated + UserDeactivated + SessionRevoked
    expect(finalEvents[2].eventType).toBe('UserDeactivated');
    expect(finalEvents[3].eventType).toBe('SessionRevoked');

    // 4. Authenticate User (Fails due to inactive user status)
    await expect(authenticateHandler.execute(loginCommand)).rejects.toThrow(InactiveUserException);
  });
});
