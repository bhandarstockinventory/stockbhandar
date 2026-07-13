import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

export interface SyncOperation {
  id: string;
  type: 'CHECKOUT' | 'CREATE_CUSTOMER' | 'CREATE_PRODUCT' | 'GRN';
  payload: any;
  status: 'PENDING' | 'SYNCING' | 'ERROR' | 'SUCCESS';
  retryCount: number;
  error?: string;
  timestamp: number;
}

export interface IQueueStorage {
  getQueue(): SyncOperation[];
  saveQueue(queue: SyncOperation[]): void;
}

export class LocalStorageAdapter implements IQueueStorage {
  private key = 'sync_queue';
  getQueue(): SyncOperation[] {
    const saved = localStorage.getItem(this.key);
    return saved ? JSON.parse(saved) : [];
  }
  saveQueue(queue: SyncOperation[]): void {
    localStorage.setItem(this.key, JSON.stringify(queue));
  }
}

// In the future: export class IndexedDBAdapter implements IQueueStorage { ... }
// In the future: export class SQLiteAdapter implements IQueueStorage { ... }

export function useSyncEngine(storage: IQueueStorage = new LocalStorageAdapter()) {
  const [queue, setQueue] = useState<SyncOperation[]>(() => storage.getQueue());
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    storage.saveQueue(queue);
  }, [queue, storage]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const enqueue = useCallback((type: SyncOperation['type'], payload: any) => {
    const op: SyncOperation = {
      id: uuidv4(),
      type,
      payload,
      status: 'PENDING',
      retryCount: 0,
      timestamp: Date.now(),
    };
    setQueue(q => [...q, op]);
    return op.id;
  }, []);

  const processQueue = useCallback(async () => {
    if (!isOnline) return;

    const pending = queue.filter(op => op.status === 'PENDING' || op.status === 'ERROR');
    if (pending.length === 0) return;

    for (const op of pending) {
      if (op.retryCount > 3) continue; // Skip after 3 retries, might need manual intervention

      setQueue(q => q.map(o => o.id === op.id ? { ...o, status: 'SYNCING' } : o));

      try {
        let endpoint = '';
        if (op.type === 'CHECKOUT') endpoint = '/v2/sales/checkout';
        else if (op.type === 'CREATE_CUSTOMER') endpoint = '/v2/customers';
        else if (op.type === 'CREATE_PRODUCT') endpoint = '/v2/products';
        else if (op.type === 'GRN') endpoint = '/v2/procurement/grn';

        const token = localStorage.getItem('auth_token');
        const res = await fetch(`http://localhost:3001${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(op.payload)
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        setQueue(q => q.map(o => o.id === op.id ? { ...o, status: 'SUCCESS' } : o));
      } catch (err: any) {
        setQueue(q => q.map(o => o.id === op.id ? { ...o, status: 'ERROR', error: err.message, retryCount: o.retryCount + 1 } : o));
      }
    }
    
    // Cleanup SUCCESS ops after 5 seconds
    setTimeout(() => {
        setQueue(q => q.filter(o => o.status !== 'SUCCESS'));
    }, 5000);

  }, [isOnline, queue]);

  useEffect(() => {
    const interval = setInterval(processQueue, 5000);
    return () => clearInterval(interval);
  }, [processQueue]);

  return { queue, enqueue, isOnline, processQueue };
}
