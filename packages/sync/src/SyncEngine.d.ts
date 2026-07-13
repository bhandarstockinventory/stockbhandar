import { WatermarkManager } from './engine/WatermarkManager';
import { ConflictResolver } from './conflicts/ConflictResolver';
import { SyncPolicy } from './engine/SyncPolicy';
import { SyncMetrics } from './monitoring/SyncMetrics';
export declare class SyncEngine {
    private persistence;
    private transport?;
    private policy?;
    private coordinator;
    private scheduler;
    readonly metrics: SyncMetrics;
    readonly watermarkManager: WatermarkManager;
    readonly conflictResolver: ConflictResolver;
    constructor(persistence: any, transport?: any, policy?: SyncPolicy | undefined);
    startHeartbeat(intervalMs?: number): void;
    stopHeartbeat(): void;
    triggerSync(deviceId: string, tenantId: string, storeId: string): Promise<void>;
}
