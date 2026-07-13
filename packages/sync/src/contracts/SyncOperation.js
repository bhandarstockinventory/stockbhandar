export class SyncOperation {
    id;
    aggregateId;
    aggregateType;
    operationType;
    payload;
    version;
    tenantId;
    deviceId;
    createdAt;
    metadata;
    dependsOnOperation;
    idempotencyKey;
    context;
    status;
    attempts;
    lastError;
    updatedAt;
    constructor(id, aggregateId, aggregateType, operationType, payload, version, tenantId, deviceId, status, createdAt, attempts = 0, metadata = {}, dependsOnOperation, idempotencyKey, context, updatedAt = Date.now(), lastError) {
        this.id = id;
        this.aggregateId = aggregateId;
        this.aggregateType = aggregateType;
        this.operationType = operationType;
        this.payload = payload;
        this.version = version;
        this.tenantId = tenantId;
        this.deviceId = deviceId;
        this.createdAt = createdAt;
        this.metadata = metadata;
        this.dependsOnOperation = dependsOnOperation;
        this.idempotencyKey = idempotencyKey;
        this.context = context;
        this.status = status;
        this.attempts = attempts;
        this.updatedAt = updatedAt;
        this.lastError = lastError;
    }
    markSending() {
        this.status = 'SENDING';
        this.attempts++;
        this.updatedAt = Date.now();
    }
    markSent() {
        this.status = 'SENT';
        this.updatedAt = Date.now();
    }
    markAcknowledged() {
        this.status = 'ACKNOWLEDGED';
        this.updatedAt = Date.now();
    }
    markCompleted() {
        this.status = 'COMPLETED';
        this.updatedAt = Date.now();
    }
    markFailed(error, maxAttempts) {
        this.lastError = error;
        this.updatedAt = Date.now();
        if (this.attempts >= maxAttempts) {
            this.status = 'DEAD_LETTER';
        }
        else {
            this.status = 'PENDING';
        }
    }
}
