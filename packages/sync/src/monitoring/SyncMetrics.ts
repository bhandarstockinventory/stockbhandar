export class SyncMetrics {
  public latencyMs: number = 0;
  public queueSize: number = 0;
  public orphanCount: number = 0;
  public retryRate: number = 0;
  public dlqCount: number = 0;
  public averageSyncDurationMs: number = 0;
  public eventsPerSecond: number = 0;
  public conflictsPerHour: number = 0;

  private totalSyncs: number = 0;
  private totalDurationMs: number = 0;

  public recordSyncRun(durationMs: number, eventCount: number): void {
    this.totalSyncs++;
    this.totalDurationMs += durationMs;
    this.averageSyncDurationMs = this.totalDurationMs / this.totalSyncs;
    if (durationMs > 0) {
      this.eventsPerSecond = (eventCount / durationMs) * 1000;
    }
  }

  public updateQueueSize(size: number): void {
    this.queueSize = size;
  }

  public updateOrphanCount(count: number): void {
    this.orphanCount = count;
  }

  public incrementDlqCount(): void {
    this.dlqCount++;
  }
}
