export type SchedulerPolicy = 'Manual' | 'Immediate' | 'Periodic' | 'Connectivity' | 'BatteryAware' | 'ForegroundOnly' | 'Background';

export class SyncScheduler {
  private activePolicy: SchedulerPolicy = 'Periodic';
  private timer: any = null;

  constructor(private triggerSync: () => Promise<void>) {}

  public setPolicy(policy: SchedulerPolicy): void {
    this.activePolicy = policy;
    this.applyPolicy();
  }

  public getPolicy(): SchedulerPolicy {
    return this.activePolicy;
  }

  private applyPolicy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }

    if (this.activePolicy === 'Periodic') {
      this.timer = setInterval(() => {
        this.triggerSync();
      }, 30000);
    }
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
