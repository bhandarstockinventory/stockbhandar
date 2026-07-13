import { describe, it, expect } from 'vitest';
import { SyncEngine } from '../SyncEngine';
import { InMemoryStorageAdapter } from '../drivers/InMemoryStorageAdapter';
import { MockSyncTransport } from '../transport/MockSyncTransport';
import { SyncOperation } from '../contracts/SyncOperation';
import { SyncOperationsCollection } from '../replication/OutboundReplication';
import { ProjectionVersionManager } from '../versioning/ProjectionVersionManager';
import { ProjectionRebuilder } from '../recovery/ProjectionRebuilder';
import { localEventBus } from '../LocalDomainEvents';
const ProductsCollection = {
    name: 'products',
    aggregateType: 'Product',
    version: 1
};
const CustomersCollection = {
    name: 'customers',
    aggregateType: 'Customer',
    version: 1
};
describe('Sync Engine - Phase 2D Certification', () => {
    // --- Certification Scenario 1: Offline Create, Reconnect, and Sync ---
    it('should support Scenario 1: Offline checkout, reconnect, and push/pull sync', async () => {
        const dbA = new InMemoryStorageAdapter();
        const transport = new MockSyncTransport();
        const policy = {
            maxBatchSize: 100,
            maxRetryAttempts: 3,
            timeoutMs: 5000,
            backoffIntervalMs: 100,
            defaultConflictStrategy: 'ServerWins',
            enableCompression: false,
            deadLetterPolicy: 'SKIP_TO_DLQ'
        };
        const engineA = new SyncEngine(dbA, transport, policy);
        // 1. Device A goes offline (simulate transport network failure)
        transport.failPush = true;
        // 2. Device A creates a product offline (saves operation to outbox queue)
        const op = new SyncOperation('op-1', 'prod-100', 'Product', 'PRODUCT_CREATED', { id: 'prod-100', name: 'Wooden Desk', price: 499, version: 1 }, 1, 't-1', 'd-1', 'PENDING', Date.now());
        await dbA.save(SyncOperationsCollection, op.id, op);
        // Verify it fails to push when offline
        await expect(engineA.triggerSync('d-1', 't-1', 's-1')).rejects.toThrow();
        // 3. Reconnect Device A
        transport.failPush = false;
        // Simulate event bus listeners
        let projectionFired = false;
        localEventBus.on('PROJECTION_INVALIDATED', () => {
            projectionFired = true;
        });
        // 4. Trigger Sync (Outbound push advances)
        await engineA.triggerSync('d-1', 't-1', 's-1');
        expect(projectionFired).toBe(true);
        // Check operation marked as COMPLETED
        const savedOp = await dbA.getById(SyncOperationsCollection, 'op-1');
        expect(savedOp.status).toBe('COMPLETED');
        // Check push watermark advanced
        const watermark = await engineA.watermarkManager.getPushWatermark('d-1', 't-1');
        expect(watermark.lastPushedSequence).toBe(1);
        // 5. Device B pulls the event
        const dbB = new InMemoryStorageAdapter();
        const engineB = new SyncEngine(dbB, transport, policy);
        // Populate Device B transport mock pull data
        const envelope = {
            id: 'env-1',
            tenantId: 't-1',
            storeId: 's-1',
            deviceId: 'd-1',
            sequence: 1,
            events: [
                {
                    id: 'op-1',
                    eventId: 'op-1',
                    eventType: 'PRODUCT_CREATED',
                    aggregateId: 'prod-100',
                    payload: { id: 'prod-100', name: 'Wooden Desk', price: 499, version: 1 },
                    metadata: { sequence: '1', aggregateType: 'Product' },
                    state: 'PENDING',
                    retryCount: 0,
                    createdAt: Date.now()
                }
            ],
            compression: 'NONE',
            encoding: 'JSON',
            checksum: 'sum',
            protocolVersion: '1.0.0',
            minimumCompatibleVersion: '1.0.0'
        };
        transport.inboundEnvelopes.push(envelope);
        // Overwrite mock transport pull to return this envelope
        transport.pull = async () => envelope;
        const pullCount = await engineB.triggerSync('d-2', 't-1', 's-1');
        // Verify Device B persistence saved the entity
        const prodOnB = await dbB.getById(ProductsCollection, 'prod-100');
        expect(prodOnB).not.toBeNull();
        expect(prodOnB.name).toBe('Wooden Desk');
        // Verify pull watermark advanced on B
        const pullWatermarkB = await engineB.watermarkManager.getPullWatermark('d-2', 't-1');
        expect(pullWatermarkB.lastPulledSequence).toBe(1);
    });
    // --- Scenario 2: Two-Device Concurrency & Manual Resolution (DEFER) ---
    it('should support Scenario 2: Offline conflict, evaluate DEFER, and resolve manually', async () => {
        const db = new InMemoryStorageAdapter();
        const transport = new MockSyncTransport();
        const policy = {
            maxBatchSize: 100,
            maxRetryAttempts: 3,
            timeoutMs: 5000,
            backoffIntervalMs: 100,
            defaultConflictStrategy: 'Defer', // Set default conflict policy to Defer
            enableCompression: false,
            deadLetterPolicy: 'SKIP_TO_DLQ'
        };
        const engine = new SyncEngine(db, transport, policy);
        engine.conflictResolver.registerStrategy('Defer', {
            resolve: () => 'DEFER'
        });
        // Device local Customer state is already edited to version 2 offline
        const localCustomer = { id: 'cust-999', name: 'Alice Local', version: 2, conflictPolicy: 'Defer' };
        await db.save(CustomersCollection, 'cust-999', localCustomer);
        // Set mock inbound sync queue with a conflicting customer edit (version 2)
        const envelope = {
            id: 'env-conflict',
            tenantId: 't-1',
            storeId: 's-1',
            deviceId: 'd-server',
            sequence: 1,
            events: [
                {
                    id: 'evt-conflict-1',
                    eventId: 'evt-conflict-1',
                    eventType: 'CUSTOMER_UPDATED',
                    aggregateId: 'cust-999',
                    payload: { id: 'cust-999', name: 'Alice Inbound', version: 2 },
                    metadata: { sequence: '1', aggregateType: 'Customer' },
                    state: 'PENDING',
                    retryCount: 0,
                    createdAt: Date.now()
                }
            ],
            compression: 'NONE',
            encoding: 'JSON',
            checksum: 'sum-conflict',
            protocolVersion: '1.0.0',
            minimumCompatibleVersion: '1.0.0'
        };
        transport.pull = async () => envelope;
        // Trigger Inbound sync
        await engine.triggerSync('d-1', 't-1', 's-1');
        // Verify it didn't overwrite the local state (since conflict was Defer)
        const customer = await db.getById(CustomersCollection, 'cust-999');
        expect(customer.name).toBe('Alice Local');
        // Verify conflict was recorded in deferred_conflicts collection
        const conflicts = await db.query({ name: 'deferred_conflicts', aggregateType: 'Conflict', version: 1 });
        expect(conflicts.length).toBe(1);
        expect(conflicts[0].event.aggregateId).toBe('cust-999');
        // Simulate manual conflict resolution
        const resolvedCustomer = { id: 'cust-999', name: 'Alice Merged Names', version: 3 };
        await db.save(CustomersCollection, 'cust-999', resolvedCustomer);
        // Verify resolution took effect
        const finalCustomer = await db.getById(CustomersCollection, 'cust-999');
        expect(finalCustomer.name).toBe('Alice Merged Names');
        expect(finalCustomer.version).toBe(3);
    });
    // --- Scenario 3: 30-Day Catch-up and Rebuild ---
    it('should support Scenario 3: 30-day catchup, negotiate hello, process 10,000 events gap, and trigger FULL projection rebuild', async () => {
        const db = new InMemoryStorageAdapter();
        const transport = new MockSyncTransport();
        const policy = {
            maxBatchSize: 10000,
            maxRetryAttempts: 3,
            timeoutMs: 5000,
            backoffIntervalMs: 100,
            defaultConflictStrategy: 'ServerWins',
            enableCompression: false,
            deadLetterPolicy: 'SKIP_TO_DLQ'
        };
        const engine = new SyncEngine(db, transport, policy);
        const rebuilder = new ProjectionRebuilder(db);
        const versionManager = new ProjectionVersionManager(db);
        versionManager.registerExpectedVersion('products_read_model', 2);
        // 1. Device triggers connection handshake hello
        const handshakeResponse = await transport.negotiate({
            deviceId: 'd-1',
            tenantId: 't-1',
            appVersion: '1.0.0',
            protocolVersion: '1.0.0',
            clientCapabilities: {
                supportsCompression: true,
                supportedEncodings: ['JSON']
            }
        });
        expect(handshakeResponse.authenticated).toBe(true);
        expect(handshakeResponse.negotiatedCapabilities.maxBatchSize).toBe(500);
        // 2. Fetch 10,000 events backlog (simulate pulling and rebuilding)
        const events = [];
        for (let i = 1; i <= 10000; i++) {
            events.push({
                id: `event-${i}`,
                eventId: `event-${i}`,
                eventType: 'PRODUCT_UPDATED',
                aggregateId: 'prod-chair',
                payload: { id: 'prod-chair', name: `Super Office Chair V${i}`, version: i },
                metadata: { sequence: i.toString(), aggregateType: 'Product' },
                state: 'PENDING',
                retryCount: 0,
                createdAt: Date.now()
            });
        }
        const envelope = {
            id: 'env-backlog',
            tenantId: 't-1',
            storeId: 's-1',
            deviceId: 'd-server',
            sequence: 10000,
            events,
            compression: 'NONE',
            encoding: 'JSON',
            checksum: 'sum-10k',
            protocolVersion: '1.0.0',
            minimumCompatibleVersion: '1.0.0'
        };
        transport.pull = async () => envelope;
        await engine.triggerSync('d-1', 't-1', 's-1');
        // Check pull watermark updated to 10,000
        const pullWatermark = await engine.watermarkManager.getPullWatermark('d-1', 't-1');
        expect(pullWatermark.lastPulledSequence).toBe(10000);
        // 3. Trigger projection schema version check and full rebuild
        await versionManager.checkAndTriggerRebuilds(rebuilder);
        // Verify rebuilder received name and FULL mode rebuild instruction
        expect(rebuilder.rebuildsTriggered.length).toBe(1);
        expect(rebuilder.rebuildsTriggered[0]).toEqual({ name: 'products_read_model', mode: 'FULL' });
        // Verify builtVersion updated in persistence
        const verInfo = await versionManager.getVersionInfo('products_read_model');
        expect(verInfo.builtVersion).toBe(2);
        expect(verInfo.needsRebuild).toBe(false);
    });
});
