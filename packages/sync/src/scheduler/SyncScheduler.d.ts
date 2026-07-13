export type SchedulerPolicy = 'Manual' | 'Immediate' | 'Periodic' | 'Connectivity' | 'BatteryAware' | 'ForegroundOnly' | 'Background';
export declare class SyncScheduler {
    private triggerSync;
    private activePolicy;
    private timer;
    constructor(triggerSync: () => Promise<void>);
    setPolicy(policy: SchedulerPolicy): void;
    getPolicy(): SchedulerPolicy;
    private applyPolicy;
    stop(): void;
}
