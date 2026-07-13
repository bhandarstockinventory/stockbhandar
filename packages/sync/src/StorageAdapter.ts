import { SyncOperation } from './contracts/SyncOperation';
import type { SyncLifecycleState } from './types';

/**
 * StorageAdapter abstracts away whether the client is using Dexie (web) or SQLite (Expo).
 */
export interface StorageAdapter {
  // Key-Value style direct storage for auth tokens, lastSyncToken, etc.
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  
  // Generic entity operations
  getEntity<T>(tableName: string, id: string | number): Promise<T | null>;
  getAllEntities<T>(tableName: string): Promise<T[]>;
  saveEntity<T>(tableName: string, entity: T): Promise<void>;
  deleteEntity(tableName: string, id: string | number): Promise<void>;
  
  // Advanced queries can be done via a custom QueryBuilder, but for MVP we expose basic filter/search
  // queryEntities<T>(tableName: string, query: QueryBuilder): Promise<T[]>;

  // Queue Operations for the Sync Engine
  getPendingOperations(): Promise<SyncOperation[]>;
  saveOperation(operation: SyncOperation): Promise<void>;
  updateOperationState(id: string, state: SyncLifecycleState, error?: string): Promise<void>;
  archiveOperation(id: string): Promise<void>;
}
