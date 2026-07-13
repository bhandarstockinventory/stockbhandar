import { ISyncTransport } from '../contracts/ISyncTransport';
import { WatermarkManager } from '../engine/WatermarkManager';
import { ConflictResolver } from '../conflicts/ConflictResolver';
import { SyncMetrics } from '../monitoring/SyncMetrics';
export declare class InboundReplication {
    private persistence;
    private transport;
    private watermarkManager;
    private conflictResolver;
    private metrics;
    private orphanBuffer;
    constructor(persistence: any, transport: ISyncTransport, watermarkManager: WatermarkManager, conflictResolver: ConflictResolver, metrics: SyncMetrics);
    replicate(deviceId: string, tenantId: string): Promise<number>;
    private applyEvent;
}
