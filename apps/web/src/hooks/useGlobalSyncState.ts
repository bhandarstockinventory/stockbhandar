import { useState, useEffect } from 'react';
import { localEventBus, type SyncLifecycleState } from '@app/sync';

export function useGlobalSyncState() {
  const [syncState, setSyncState] = useState<SyncLifecycleState>('SUCCESS');

  useEffect(() => {
    const handler = (event: any) => {
      if (event.entityId === 'sync') {
        setSyncState(event.payload);
      }
    };
    localEventBus.on('SYNC_STATE_CHANGED', handler);
    return () => {
      localEventBus.off('SYNC_STATE_CHANGED', handler);
    };
  }, []);

  return syncState;
}
