import { db } from './database';
import { fetchApi } from '../lib/api';

export class SyncEngine {
  private timer: any;
  private isRunning = false;
  private deviceId = 'web-client'; // In a real app, generate and store in localStorage
  private storeId = 'store-1';
  private tenantId = 'tenant-1'; // Replaced by auth

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    
    console.log('[SyncEngine] Started polling outbox_events...');
    this.timer = setInterval(() => this.poll(), 5000);
  }

  stop() {
    this.isRunning = false;
    clearInterval(this.timer);
    console.log('[SyncEngine] Stopped polling.');
  }

  private async poll() {
    try {
      const pendingEvents = await db.outbox_events.where({ status: 'PENDING' }).toArray();
      if (pendingEvents.length === 0) return;

      console.log(`[SyncEngine] Found ${pendingEvents.length} pending events to sync.`);

      const payload = {
        deviceId: this.deviceId,
        storeId: this.storeId,
        tenantId: this.tenantId,
        lastServerSequence: 0, // Should be fetched from local storage / db
        events: pendingEvents
      };

      // In MVP, we bypass token checking if none exists to allow local testing
      const token = localStorage.getItem('token');
      
      const headers: any = {
        'Content-Type': 'application/json'
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetchApi('/v2/sync/push', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (response && response.accepted) {
        // Mark accepted events as synced
        for (const id of response.accepted) {
          await db.outbox_events.update(id, { status: 'SYNCED' });
        }
        
        // Handle conflicts and rejections (MVP: mark as FAILED to prevent queue blocking)
        const failedIds = [
          ...(response.rejected || []).map((r: any) => r.id),
          ...(response.conflicts || []).map((c: any) => c.id)
        ];
        
        for (const id of failedIds) {
          await db.outbox_events.update(id, { status: 'FAILED' });
          console.error(`[SyncEngine] Event ${id} rejected or conflicted.`);
        }

        console.log(`[SyncEngine] Sync complete. Accepted: ${response.accepted.length}, Failed: ${failedIds.length}`);
      }
    } catch (error) {
      console.error('[SyncEngine] Error during sync:', error);
    }
  }
}

export const syncEngine = new SyncEngine();
