import { ILocalPersistence } from '../contracts/ILocalPersistence';
export interface PullWatermark {
    lastPulledSequence: number;
    lastSuccessfulPullTime: number;
}
export interface PushWatermark {
    lastPushedSequence: number;
    lastSuccessfulPushTime: number;
}
export declare class WatermarkManager {
    private persistence;
    constructor(persistence: ILocalPersistence);
    private getPullKey;
    private getPushKey;
    getPullWatermark(deviceId: string, tenantId: string): Promise<PullWatermark>;
    getPushWatermark(deviceId: string, tenantId: string): Promise<PushWatermark>;
    advancePull(deviceId: string, tenantId: string, sequence: number): Promise<void>;
    advancePush(deviceId: string, tenantId: string, sequence: number): Promise<void>;
}
