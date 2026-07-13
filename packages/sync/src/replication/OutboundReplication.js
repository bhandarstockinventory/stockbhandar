import { SyncOperation } from '../contracts/SyncOperation';
export const SyncOperationsCollection = {
    name: 'sync_operations',
    aggregateType: 'SyncOperation',
    version: 1
};
export const DeadLetterCollection = {
    name: 'dead_letter_queue',
    aggregateType: 'DeadLetterMessage',
    version: 1
};
export class OutboundReplication {
    persistence;
    transport;
    watermarkManager;
    policy;
    metrics;
    constructor(persistence, transport, watermarkManager, policy, metrics) {
        this.persistence = persistence;
        this.transport = transport;
        this.watermarkManager = watermarkManager;
        this.policy = policy;
        this.metrics = metrics;
    }
    async saveOp(op) {
        const data = {
            id: op.id,
            aggregateId: op.aggregateId,
            aggregateType: op.aggregateType,
            operationType: op.operationType,
            payload: op.payload,
            version: op.version,
            tenantId: op.tenantId,
            deviceId: op.deviceId,
            status: op.status,
            createdAt: op.createdAt,
            attempts: op.attempts,
            metadata: op.metadata,
            updatedAt: op.updatedAt,
            lastError: op.lastError
        };
        if (typeof this.persistence.save === 'function') {
            await this.persistence.save(SyncOperationsCollection, op.id, data);
        }
        else if (typeof this.persistence.saveOperation === 'function') {
            await this.persistence.saveOperation(data);
        }
    }
    async replicate(deviceId, tenantId, storeId) {
        const startTime = Date.now();
        const rawOps = typeof this.persistence.query === 'function'
            ? await this.persistence.query(SyncOperationsCollection, { status: 'PENDING' })
            : await this.persistence.getPendingOperations();
        if (!rawOps || rawOps.length === 0)
            return 0;
        const ops = rawOps.map((o) => new SyncOperation(o.id, o.aggregateId, o.aggregateType, o.operationType, o.payload, o.version, o.tenantId, o.deviceId, o.status, o.createdAt, o.attempts, o.metadata, o.dependsOnOperation, o.idempotencyKey, o.context, o.updatedAt, o.lastError));
        const batch = ops.slice(0, this.policy.maxBatchSize);
        for (const op of batch) {
            op.markSending();
            await this.saveOp(op);
        }
        const envelope = {
            id: crypto.randomUUID(),
            tenantId,
            storeId,
            deviceId,
            sequence: batch[batch.length - 1].version,
            events: batch.map((op) => ({
                id: op.id,
                eventId: op.id,
                eventType: op.operationType,
                aggregateId: op.aggregateId,
                payload: op.payload,
                metadata: {
                    ...op.metadata,
                    aggregateType: op.aggregateType,
                    tenantId: op.tenantId,
                    deviceId: op.deviceId,
                    createdAt: op.createdAt
                },
                state: 'PENDING',
                retryCount: op.attempts,
                createdAt: op.createdAt
            })),
            compression: this.policy.enableCompression ? 'GZIP' : 'NONE',
            encoding: 'JSON',
            checksum: 'hash-' + Date.now(),
            protocolVersion: '1.0.0',
            minimumCompatibleVersion: '1.0.0'
        };
        try {
            await this.transport.push(envelope);
            for (const op of batch) {
                op.markCompleted();
                await this.saveOp(op);
            }
            await this.watermarkManager.advancePush(deviceId, tenantId, envelope.sequence);
            const duration = Date.now() - startTime;
            this.metrics.recordSyncRun(duration, batch.length);
            this.metrics.updateQueueSize(rawOps.length - batch.length);
            return batch.length;
        }
        catch (e) {
            for (const op of batch) {
                op.markFailed(e.message, this.policy.maxRetryAttempts);
                await this.saveOp(op);
                if (op.status === 'DEAD_LETTER') {
                    this.metrics.incrementDlqCount();
                    const dlm = {
                        id: crypto.randomUUID(),
                        operation: op,
                        failureType: 'NETWORK',
                        retryCount: op.attempts,
                        lastRetryTime: Date.now(),
                        recoverable: true,
                        exceptionMessage: e.message,
                        stackTrace: e.stack,
                        createdAt: Date.now(),
                        tenantId: op.tenantId,
                        deviceId: op.deviceId
                    };
                    if (typeof this.persistence.save === 'function') {
                        await this.persistence.save(DeadLetterCollection, dlm.id, dlm);
                    }
                }
            }
            throw e;
        }
    }
}
