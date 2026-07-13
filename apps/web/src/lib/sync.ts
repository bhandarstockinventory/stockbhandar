import { 
  SyncEngine, 
  ProductRepository, 
  SalesRepository, 
  ProcurementRepository 
} from '@app/sync';
import { DexieStorageAdapter } from '../db/DexieStorageAdapter';

// 1. Initialize the Storage Adapter
export const storageAdapter = new DexieStorageAdapter();

// 2. Initialize Repositories
export const productRepo = new ProductRepository(storageAdapter);
export const salesRepo = new SalesRepository(storageAdapter);
export const procurementRepo = new ProcurementRepository(storageAdapter);

// 3. Initialize the Sync Engine
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const syncEngine = new SyncEngine(storageAdapter, {
  apiUrl: API_URL,
  getAuthToken: async () => localStorage.getItem('auth_token')
});

// Optionally auto-trigger sync engine periodically or on app load
if (typeof window !== 'undefined') {
  // Start the sync engine heartbeat (which triggers inbound/outbound syncs periodically)
  syncEngine.startHeartbeat(30000);
}
