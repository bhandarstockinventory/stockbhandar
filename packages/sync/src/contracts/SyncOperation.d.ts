import { BoundedContext } from '../types';
export type SyncOperationStatus = 'PENDING' | 'SENDING' | 'SENT' | 'ACKNOWLEDGED' | 'COMPLETED' | 'DEAD_LETTER' | 'SYNCING' | 'ERROR' | 'SUCCESS' | 'CONFLICT' | 'ARCHIVED';
export declare class SyncOperation {
    readonly id: string;
    readonly aggregateId: string;
    readonly aggregateType: string;
    readonly operationType: string;
    readonly payload: any;
    readonly version: number;
    readonly tenantId: string;
    readonly deviceId: string;
    readonly createdAt: number;
    readonly metadata: Readonly<Record<string, unknown>>;
    readonly dependsOnOperation?: string | undefined;
    readonly idempotencyKey?: string | undefined;
    readonly context?: BoundedContext | undefined;
    status: SyncOperationStatus;
    attempts: number;
    lastError?: string;
    updatedAt: number;
    constructor(id: string, aggregateId: string, aggregateType: string, operationType: string, payload: any, version: number, tenantId: string, deviceId: string, status: SyncOperationStatus, createdAt: number, attempts?: number, metadata?: Readonly<Record<string, unknown>>, dependsOnOperation?: string | undefined, idempotencyKey?: string | undefined, context?: BoundedContext | undefined, updatedAt?: number, lastError?: string);
    markSending(): void;
    markSent(): void;
    markAcknowledged(): void;
    markCompleted(): void;
    markFailed(error: string, maxAttempts: number): void;
}
