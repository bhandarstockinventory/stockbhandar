import { SyncOperation } from '../contracts/SyncOperation';
export interface DeadLetterMessage {
    readonly id: string;
    readonly operation: SyncOperation;
    readonly failureType: 'NETWORK' | 'CONFLICT' | 'VALIDATION' | 'CRASH';
    readonly retryCount: number;
    readonly lastRetryTime: number;
    readonly recoverable: boolean;
    readonly exceptionMessage: string;
    readonly stackTrace?: string;
    readonly createdAt: number;
    readonly tenantId: string;
    readonly deviceId: string;
}
