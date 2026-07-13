export interface SyncPolicy {
    readonly maxBatchSize: number;
    readonly maxRetryAttempts: number;
    readonly timeoutMs: number;
    readonly backoffIntervalMs: number;
    readonly defaultConflictStrategy: 'ServerWins' | 'ClientWins' | 'Merge' | 'LastWriteWins' | 'Defer' | 'Retry';
    readonly enableCompression: boolean;
    readonly deadLetterPolicy: 'STOP_QUEUE' | 'SKIP_TO_DLQ';
}
