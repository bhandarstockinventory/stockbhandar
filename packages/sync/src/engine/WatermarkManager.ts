import { ILocalPersistence } from '../contracts/ILocalPersistence';

export interface PullWatermark {
  lastPulledSequence: number;
  lastSuccessfulPullTime: number;
}

export interface PushWatermark {
  lastPushedSequence: number;
  lastSuccessfulPushTime: number;
}

export class WatermarkManager {
  constructor(private persistence: ILocalPersistence) {}

  private getPullKey(deviceId: string, tenantId: string): string {
    return `sync.pull_watermark.${deviceId}.${tenantId}`;
  }

  private getPushKey(deviceId: string, tenantId: string): string {
    return `sync.push_watermark.${deviceId}.${tenantId}`;
  }

  async getPullWatermark(deviceId: string, tenantId: string): Promise<PullWatermark> {
    const raw = await this.persistence.get(this.getPullKey(deviceId, tenantId));
    if (!raw) {
      return { lastPulledSequence: 0, lastSuccessfulPullTime: 0 };
    }
    return JSON.parse(raw);
  }

  async getPushWatermark(deviceId: string, tenantId: string): Promise<PushWatermark> {
    const raw = await this.persistence.get(this.getPushKey(deviceId, tenantId));
    if (!raw) {
      return { lastPushedSequence: 0, lastSuccessfulPushTime: 0 };
    }
    return JSON.parse(raw);
  }

  async advancePull(deviceId: string, tenantId: string, sequence: number): Promise<void> {
    const watermark: PullWatermark = {
      lastPulledSequence: sequence,
      lastSuccessfulPullTime: Date.now()
    };
    await this.persistence.set(this.getPullKey(deviceId, tenantId), JSON.stringify(watermark));
  }

  async advancePush(deviceId: string, tenantId: string, sequence: number): Promise<void> {
    const watermark: PushWatermark = {
      lastPushedSequence: sequence,
      lastSuccessfulPushTime: Date.now()
    };
    await this.persistence.set(this.getPushKey(deviceId, tenantId), JSON.stringify(watermark));
  }
}
