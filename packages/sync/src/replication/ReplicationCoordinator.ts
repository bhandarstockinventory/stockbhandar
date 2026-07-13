import { OutboundReplication } from './OutboundReplication';
import { InboundReplication } from './InboundReplication';

export class ReplicationCoordinator {
  constructor(
    private outbound: OutboundReplication,
    private inbound: InboundReplication
  ) {}

  public async sync(deviceId: string, tenantId: string, storeId: string): Promise<{ sent: number; received: number }> {
    const sent = await this.outbound.replicate(deviceId, tenantId, storeId);
    const received = await this.inbound.replicate(deviceId, tenantId);
    return { sent, received };
  }
}
