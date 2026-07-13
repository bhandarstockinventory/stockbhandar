export declare class SyncMetrics {
    latencyMs: number;
    queueSize: number;
    orphanCount: number;
    retryRate: number;
    dlqCount: number;
    averageSyncDurationMs: number;
    eventsPerSecond: number;
    conflictsPerHour: number;
    private totalSyncs;
    private totalDurationMs;
    recordSyncRun(durationMs: number, eventCount: number): void;
    updateQueueSize(size: number): void;
    updateOrphanCount(count: number): void;
    incrementDlqCount(): void;
}
