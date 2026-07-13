export class SyncMetrics {
    latencyMs = 0;
    queueSize = 0;
    orphanCount = 0;
    retryRate = 0;
    dlqCount = 0;
    averageSyncDurationMs = 0;
    eventsPerSecond = 0;
    conflictsPerHour = 0;
    totalSyncs = 0;
    totalDurationMs = 0;
    recordSyncRun(durationMs, eventCount) {
        this.totalSyncs++;
        this.totalDurationMs += durationMs;
        this.averageSyncDurationMs = this.totalDurationMs / this.totalSyncs;
        if (durationMs > 0) {
            this.eventsPerSecond = (eventCount / durationMs) * 1000;
        }
    }
    updateQueueSize(size) {
        this.queueSize = size;
    }
    updateOrphanCount(count) {
        this.orphanCount = count;
    }
    incrementDlqCount() {
        this.dlqCount++;
    }
}
