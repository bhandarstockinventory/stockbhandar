import { localEventBus } from './LocalDomainEvents';
import { ILocalPersistence } from './contracts/ILocalPersistence';
import { ISyncTransport } from './contracts/ISyncTransport';
import { ReplicationCoordinator } from './replication/ReplicationCoordinator';
import { OutboundReplication } from './replication/OutboundReplication';
import { InboundReplication } from './replication/InboundReplication';
import { WatermarkManager } from './engine/WatermarkManager';
import { ConflictResolver } from './conflicts/ConflictResolver';
import { SyncPolicy } from './engine/SyncPolicy';
import { SyncMetrics } from './monitoring/SyncMetrics';
import { SyncScheduler } from './scheduler/SyncScheduler';
import { MockSyncTransport } from './transport/MockSyncTransport';

export class SyncEngine {
  private coordinator: ReplicationCoordinator;
  private scheduler: SyncScheduler;
  public readonly metrics = new SyncMetrics();
  public readonly watermarkManager: WatermarkManager;
  public readonly conflictResolver = new ConflictResolver();

  constructor(
    private persistence: any,
    private transport?: any,
    private policy?: SyncPolicy
  ) {
    const defaultPolicy: SyncPolicy = {
      maxBatchSize: 100,
      maxRetryAttempts: 3,
      timeoutMs: 5000,
      backoffIntervalMs: 100,
      defaultConflictStrategy: 'ServerWins',
      enableCompression: false,
      deadLetterPolicy: 'SKIP_TO_DLQ'
    };

    const actualPolicy = policy || defaultPolicy;
    const actualTransport = transport && typeof (transport as any).push === 'function' 
      ? transport 
      : new MockSyncTransport();

    this.watermarkManager = new WatermarkManager(this.persistence);
    const outbound = new OutboundReplication(
      this.persistence, actualTransport, this.watermarkManager, actualPolicy, this.metrics
    );
    const inbound = new InboundReplication(
      this.persistence, actualTransport, this.watermarkManager, this.conflictResolver, this.metrics
    );
    this.coordinator = new ReplicationCoordinator(outbound, inbound);
    this.scheduler = new SyncScheduler(async () => {
      await this.triggerSync('d-default', 't-default', 's-default');
    });
  }

  public startHeartbeat(intervalMs: number = 60000): void {
    this.scheduler.setPolicy('Periodic');
  }

  public stopHeartbeat(): void {
    this.scheduler.stop();
  }

  public async triggerSync(deviceId: string, tenantId: string, storeId: string): Promise<void> {
    localEventBus.emit('SYNC_STATE_CHANGED', {
      type: 'SYNC_STATE_CHANGED',
      entityType: 'global',
      entityId: 'sync',
      payload: 'SYNCING'
    });

    try {
      const stats = await this.coordinator.sync(deviceId, tenantId, storeId);
      
      localEventBus.emit('PROJECTION_INVALIDATED', {
        type: 'PROJECTION_INVALIDATED',
        entityType: 'global',
        entityId: 'sync',
        payload: stats
      });

      localEventBus.emit('SYNC_STATE_CHANGED', {
        type: 'SYNC_STATE_CHANGED',
        entityType: 'global',
        entityId: 'sync',
        payload: 'SYNCED'
      });
    } catch (e) {
      localEventBus.emit('SYNC_STATE_CHANGED', {
        type: 'SYNC_STATE_CHANGED',
        entityType: 'global',
        entityId: 'sync',
        payload: 'FAILED'
      });
      throw e;
    }
  }
}
