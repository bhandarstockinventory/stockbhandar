import { describe, it, expect } from 'vitest';
import {
  InMemoryEventStore,
  InMemoryOutbox,
  InMemoryUnitOfWork,
  FaultInjectingUnitOfWork,
  StoredEvent,
  OutboxMessage
} from '../index';

describe('Persistence Infrastructure Certification & Verification', () => {

  // Test setup helper
  function setup() {
    const eventStore = new InMemoryEventStore();
    const outbox = new InMemoryOutbox();
    const uow = new InMemoryUnitOfWork(eventStore, outbox);
    const faultUow = new FaultInjectingUnitOfWork(uow);
    return { eventStore, outbox, uow, faultUow };
  }

  // --- Scenario 1: Commit persists changes ---
  it('Scenario 1: Commit persists changes (Aggregate -> EventStore -> Outbox -> Commit)', async () => {
    const { eventStore, outbox, uow } = setup();
    const tx = await uow.begin();

    const aggregateId = 'agg-1';
    const eventId = 'evt-1';
    const storedEvent: StoredEvent = {
      id: eventId,
      tenantId: 'tenant-1',
      aggregateId,
      aggregateType: 'Product',
      version: 1,
      eventType: 'ProductCreated',
      payload: { name: 'Chair' },
      metadata: {},
      occurredAt: Date.now()
    };

    const outboxMsg: OutboxMessage = {
      id: 'out-1',
      eventId,
      eventType: 'ProductCreated',
      aggregateId,
      payload: { name: 'Chair' },
      metadata: {},
      state: 'PENDING',
      retryCount: 0,
      createdAt: Date.now()
    };

    // Append within transaction
    await eventStore.appendEvents(aggregateId, 0, [storedEvent], tx);
    await outbox.appendMessages([outboxMsg], tx);

    // Uncommitted events should not be visible globally yet
    let committedEvents = await eventStore.getEventsForAggregate(aggregateId);
    expect(committedEvents).toHaveLength(0);

    let pendingMessages = await outbox.getPendingMessages();
    expect(pendingMessages).toHaveLength(0);

    // Commit transaction
    await tx.commit();

    // Now committed changes are globally visible
    committedEvents = await eventStore.getEventsForAggregate(aggregateId);
    expect(committedEvents).toHaveLength(1);
    expect(committedEvents[0].id).toBe(eventId);
    expect(committedEvents[0].serverSequence).toBe(1);

    pendingMessages = await outbox.getPendingMessages();
    expect(pendingMessages).toHaveLength(1);
    expect(pendingMessages[0].eventId).toBe(eventId);
  });

  // --- Scenario 2: Rollback discards all appends ---
  it('Scenario 2: Rollback discards all appends (Aggregate -> Exception -> Rollback -> Empty)', async () => {
    const { eventStore, outbox, uow } = setup();
    const tx = await uow.begin();

    const aggregateId = 'agg-1';
    const eventId = 'evt-1';
    const storedEvent: StoredEvent = {
      id: eventId,
      tenantId: 'tenant-1',
      aggregateId,
      aggregateType: 'Product',
      version: 1,
      eventType: 'ProductCreated',
      payload: { name: 'Chair' },
      metadata: {},
      occurredAt: Date.now()
    };

    const outboxMsg: OutboxMessage = {
      id: 'out-1',
      eventId,
      eventType: 'ProductCreated',
      aggregateId,
      payload: { name: 'Chair' },
      metadata: {},
      state: 'PENDING',
      retryCount: 0,
      createdAt: Date.now()
    };

    await eventStore.appendEvents(aggregateId, 0, [storedEvent], tx);
    await outbox.appendMessages([outboxMsg], tx);

    // Trigger rollback due to simulated exception
    await tx.rollback();

    // Verify nothing is written
    const committedEvents = await eventStore.getEventsForAggregate(aggregateId);
    expect(committedEvents).toHaveLength(0);

    const pendingMessages = await outbox.getPendingMessages();
    expect(pendingMessages).toHaveLength(0);
  });

  // --- Scenario 3: Version mismatch throws Optimistic Lock Exception ---
  it('Scenario 3: Concurrent Writes -> Version Conflict -> Optimistic Lock Exception', async () => {
    const { eventStore } = setup();
    const aggregateId = 'agg-1';
    const storedEvent: StoredEvent = {
      id: 'evt-1',
      tenantId: 'tenant-1',
      aggregateId,
      aggregateType: 'Product',
      version: 1,
      eventType: 'ProductCreated',
      payload: { name: 'Chair' },
      metadata: {},
      occurredAt: Date.now()
    };

    // Expected version 0 should match current version 0
    await eventStore.appendEvents(aggregateId, 0, [storedEvent]);

    // Next append should expect version 1, but we pass expectedVersion 0 to simulate concurrency conflict
    const conflictingEvent: StoredEvent = {
      id: 'evt-2',
      tenantId: 'tenant-1',
      aggregateId,
      aggregateType: 'Product',
      version: 2,
      eventType: 'ProductUpdated',
      payload: { name: 'Table' },
      metadata: {},
      occurredAt: Date.now()
    };

    await expect(eventStore.appendEvents(aggregateId, 0, [conflictingEvent])).rejects.toThrow(
      'Concurrency violation'
    );
  });

  // --- Double commit rejected ---
  it('should reject double commit', async () => {
    const { uow } = setup();
    const tx = await uow.begin();
    await tx.commit();
    await expect(tx.commit()).rejects.toThrow('Transaction is not active');
  });

  // --- Commit after rollback rejected ---
  it('should reject commit after rollback', async () => {
    const { uow } = setup();
    const tx = await uow.begin();
    await tx.rollback();
    await expect(tx.commit()).rejects.toThrow('Transaction is not active');
  });

  // --- Rollback after commit rejected ---
  it('should reject rollback after commit', async () => {
    const { uow } = setup();
    const tx = await uow.begin();
    await tx.commit();
    await expect(tx.rollback()).rejects.toThrow('Transaction is not active');
  });

  // --- Nested transaction forbidden ---
  it('should reject nested transaction begin', async () => {
    const { uow } = setup();
    await uow.begin();
    await expect(uow.begin()).rejects.toThrow('Nested transactions are not supported');
  });

  // --- Transaction dispose releases resources/closes transaction ---
  it('should close transaction on dispose', async () => {
    const { uow } = setup();
    const tx = await uow.begin();
    await tx.dispose();
    expect(tx.isActive).toBe(false);
  });

  // --- Outbox ordering (FIFO sorting) ---
  it('should get pending outbox messages in FIFO order and limit by batch size', async () => {
    const { outbox } = setup();

    const msg1: OutboxMessage = {
      id: 'out-1',
      eventId: 'evt-1',
      eventType: 'E1',
      aggregateId: 'agg-1',
      payload: {},
      metadata: {},
      state: 'PENDING',
      retryCount: 0,
      createdAt: Date.now()
    };

    const msg2: OutboxMessage = {
      id: 'out-2',
      eventId: 'evt-2',
      eventType: 'E2',
      aggregateId: 'agg-1',
      payload: {},
      metadata: {},
      state: 'PENDING',
      retryCount: 0,
      createdAt: Date.now() + 10
    };

    await outbox.appendMessages([msg1, msg2]);

    const batch = await outbox.getPendingMessages({ batchSize: 1 });
    expect(batch).toHaveLength(1);
    expect(batch[0].id).toBe('out-1');
  });

  // --- Event ordering (by server sequence) ---
  it('should append events and sequence them in global order', async () => {
    const { eventStore } = setup();

    const event1: StoredEvent = {
      id: 'evt-1',
      tenantId: 'tenant-1',
      aggregateId: 'agg-1',
      aggregateType: 'Product',
      version: 1,
      eventType: 'Created',
      payload: {},
      metadata: {},
      occurredAt: Date.now()
    };

    const event2: StoredEvent = {
      id: 'evt-2',
      tenantId: 'tenant-1',
      aggregateId: 'agg-2',
      aggregateType: 'Product',
      version: 1,
      eventType: 'Created',
      payload: {},
      metadata: {},
      occurredAt: Date.now()
    };

    await eventStore.appendEvents('agg-1', 0, [event1]);
    await eventStore.appendEvents('agg-2', 0, [event2]);

    const all = await eventStore.getAllEvents();
    expect(all).toHaveLength(2);
    expect(all[0].id).toBe('evt-1');
    expect(all[0].serverSequence).toBe(1);
    expect(all[1].id).toBe('evt-2');
    expect(all[1].serverSequence).toBe(2);
  });

  // --- Stream options (filtering by sequence range and batchSize chunking) ---
  it('should stream events filtering by sequence and chunking by batchSize', async () => {
    const { eventStore } = setup();

    const events: StoredEvent[] = Array.from({ length: 5 }, (_, i) => ({
      id: `evt-${i + 1}`,
      tenantId: 'tenant-1',
      aggregateId: `agg-${i + 1}`,
      aggregateType: 'Product',
      version: 1,
      eventType: 'Created',
      payload: {},
      metadata: {},
      occurredAt: Date.now()
    }));

    for (let i = 0; i < events.length; i++) {
      await eventStore.appendEvents(`agg-${i + 1}`, 0, [events[i]]);
    }

    const streamed: StoredEvent[] = [];
    for await (const event of eventStore.stream({
      fromServerSequence: 1,
      toServerSequence: 4,
      batchSize: 2
    })) {
      streamed.push(event);
    }

    expect(streamed).toHaveLength(3);
    expect(streamed.map(e => e.id)).toEqual(['evt-2', 'evt-3', 'evt-4']);
  });

  // --- Retry limit counting in outbox ---
  it('should not retrieve outbox messages that exceed retry limit', async () => {
    const { outbox } = setup();
    const msg: OutboxMessage = {
      id: 'out-1',
      eventId: 'evt-1',
      eventType: 'Created',
      aggregateId: 'agg-1',
      payload: {},
      metadata: {},
      state: 'PENDING',
      retryCount: 5, // max retry reached
      createdAt: Date.now()
    };

    await outbox.appendMessages([msg]);

    const pending = await outbox.getPendingMessages({ maxRetries: 5 });
    expect(pending).toHaveLength(0);
  });

  // --- Failure during commit (using FaultInjectingUnitOfWork beforeCommit/afterCommit) ---
  it('should fail commit when beforeCommit fault is enabled and not persist changes', async () => {
    const { eventStore, outbox, uow, faultUow } = setup();
    faultUow.enableFault('beforeCommit');

    const tx = await faultUow.begin();

    const storedEvent: StoredEvent = {
      id: 'evt-1',
      tenantId: 't-1',
      aggregateId: 'agg-1',
      aggregateType: 'P',
      version: 1,
      eventType: 'C',
      payload: {},
      metadata: {},
      occurredAt: Date.now()
    };

    await eventStore.appendEvents('agg-1', 0, [storedEvent], tx);
    await expect(tx.commit()).rejects.toThrow('Fault injected before commit');

    // Rollback is triggered, events are cleared
    await tx.rollback();
    const committed = await eventStore.getEventsForAggregate('agg-1');
    expect(committed).toHaveLength(0);
  });

  // --- Outbox state transitions (PENDING -> PROCESSED/FAILED) ---
  it('should transition outbox message states correctly', async () => {
    const { outbox } = setup();
    const msg: OutboxMessage = {
      id: 'out-1',
      eventId: 'evt-1',
      eventType: 'Created',
      aggregateId: 'agg-1',
      payload: {},
      metadata: {},
      state: 'PENDING',
      retryCount: 0,
      createdAt: Date.now()
    };

    await outbox.appendMessages([msg]);

    // Mark as failed once
    await outbox.markAsFailed('out-1', 'Simulated processing error');
    let pending = await outbox.getPendingMessages();
    expect(pending).toHaveLength(1);
    expect(pending[0].state).toBe('FAILED');
    expect(pending[0].retryCount).toBe(1);

    // Mark as processed
    await outbox.markAsProcessed(['out-1']);
    pending = await outbox.getPendingMessages();
    expect(pending).toHaveLength(0);
  });
});
