import { ISyncTransport } from '../contracts/ISyncTransport';
import { SyncPolicy } from '../engine/SyncPolicy';
import { WatermarkManager } from '../engine/WatermarkManager';
import { SyncMetrics } from '../monitoring/SyncMetrics';
export declare const SyncOperationsCollection: {
    name: string;
    aggregateType: string;
    version: number;
};
export declare const DeadLetterCollection: {
    name: string;
    aggregateType: string;
    version: number;
};
export declare class OutboundReplication {
    private persistence;
    private transport;
    private watermarkManager;
    private policy;
    private metrics;
    constructor(persistence: any, transport: ISyncTransport, watermarkManager: WatermarkManager, policy: SyncPolicy, metrics: SyncMetrics);
    private saveOp;
    replicate(deviceId: string, tenantId: string, storeId: string): Promise<number>;
}
