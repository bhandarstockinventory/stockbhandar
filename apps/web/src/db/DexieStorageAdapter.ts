import type { StorageAdapter, SyncOperation, SyncLifecycleState } from '@app/sync';
import { db } from './database';

export class DexieStorageAdapter implements StorageAdapter {
  
  async get(key: string): Promise<string | null> {
    const record = await db.kv_store.get(key);
    return record ? record.value : null;
  }

  async set(key: string, value: string): Promise<void> {
    await db.kv_store.put({ key, value });
  }

  async getEntity<T>(tableName: string, id: string | number): Promise<T | null> {
    const table = db.table(tableName);
    const result = await table.get(id);
    return result || null;
  }

  async getAllEntities<T>(tableName: string): Promise<T[]> {
    const table = db.table(tableName);
    return await table.toArray();
  }

  async saveEntity<T>(tableName: string, entity: T): Promise<void> {
    const table = db.table(tableName);
    await table.put(entity);
  }

  async deleteEntity(tableName: string, id: string | number): Promise<void> {
    const table = db.table(tableName);
    await table.delete(id);
  }

  async getPendingOperations(): Promise<SyncOperation[]> {
    return await db.sync_operations
      .where('status')
      .anyOf(['PENDING', 'ERROR'])
      .toArray();
  }

  async saveOperation(operation: SyncOperation): Promise<void> {
    await db.sync_operations.put(operation);
  }

  async updateOperationState(id: string, state: SyncLifecycleState, error?: string): Promise<void> {
    const op = await db.sync_operations.get(id);
    if (op) {
      op.status = state;
      if (error) op.lastError = error;
      op.updatedAt = Date.now();
      await db.sync_operations.put(op);
    }
  }

  async archiveOperation(id: string): Promise<void> {
    const op = await db.sync_operations.get(id);
    if (op) {
      op.status = 'ARCHIVED';
      op.updatedAt = Date.now();
      await db.sync_operations.put(op);
    }
  }
}
