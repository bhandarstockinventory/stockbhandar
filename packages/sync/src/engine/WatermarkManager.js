export class WatermarkManager {
    persistence;
    constructor(persistence) {
        this.persistence = persistence;
    }
    getPullKey(deviceId, tenantId) {
        return `sync.pull_watermark.${deviceId}.${tenantId}`;
    }
    getPushKey(deviceId, tenantId) {
        return `sync.push_watermark.${deviceId}.${tenantId}`;
    }
    async getPullWatermark(deviceId, tenantId) {
        const raw = await this.persistence.get(this.getPullKey(deviceId, tenantId));
        if (!raw) {
            return { lastPulledSequence: 0, lastSuccessfulPullTime: 0 };
        }
        return JSON.parse(raw);
    }
    async getPushWatermark(deviceId, tenantId) {
        const raw = await this.persistence.get(this.getPushKey(deviceId, tenantId));
        if (!raw) {
            return { lastPushedSequence: 0, lastSuccessfulPushTime: 0 };
        }
        return JSON.parse(raw);
    }
    async advancePull(deviceId, tenantId, sequence) {
        const watermark = {
            lastPulledSequence: sequence,
            lastSuccessfulPullTime: Date.now()
        };
        await this.persistence.set(this.getPullKey(deviceId, tenantId), JSON.stringify(watermark));
    }
    async advancePush(deviceId, tenantId, sequence) {
        const watermark = {
            lastPushedSequence: sequence,
            lastSuccessfulPushTime: Date.now()
        };
        await this.persistence.set(this.getPushKey(deviceId, tenantId), JSON.stringify(watermark));
    }
}
