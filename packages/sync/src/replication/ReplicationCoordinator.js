export class ReplicationCoordinator {
    outbound;
    inbound;
    constructor(outbound, inbound) {
        this.outbound = outbound;
        this.inbound = inbound;
    }
    async sync(deviceId, tenantId, storeId) {
        const sent = await this.outbound.replicate(deviceId, tenantId, storeId);
        const received = await this.inbound.replicate(deviceId, tenantId);
        return { sent, received };
    }
}
