import { OutboundReplication } from './OutboundReplication';
import { InboundReplication } from './InboundReplication';
export declare class ReplicationCoordinator {
    private outbound;
    private inbound;
    constructor(outbound: OutboundReplication, inbound: InboundReplication);
    sync(deviceId: string, tenantId: string, storeId: string): Promise<{
        sent: number;
        received: number;
    }>;
}
