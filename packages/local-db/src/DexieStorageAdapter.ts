import { StorageAdapter, IdResolver } from '@app/platform';
import { db, RetailOSDatabase } from './RetailOSDatabase';

export class DexieStorageAdapter implements StorageAdapter, IdResolver {
  constructor(private database: RetailOSDatabase = db) {}

  // Key-Value style direct storage for auth tokens, etc.
  async get(key: string): Promise<string | null> {
    const record = await this.database.localSettings.get(key);
    return record ? record.value : null;
  }

  async set(key: string, value: string): Promise<void> {
    await this.database.localSettings.put({ key, value });
  }

  // Generic entity operations
  async getEntity<T>(tableName: string, id: string): Promise<T | null> {
    const table = this.database.table(tableName);
    return (await table.get(id)) || null;
  }

  async getAllEntities<T>(tableName: string): Promise<T[]> {
    const table = this.database.table(tableName);
    return await table.toArray();
  }

  async saveEntity<T>(tableName: string, entity: T): Promise<void> {
    const table = this.database.table(tableName);
    await table.put(entity);
  }

  async deleteEntity(tableName: string, id: string): Promise<void> {
    // Soft delete implementation is dependent on the table, but adapter does hard delete if called directly.
    // Use case should handle soft-delete by setting isDeleted = true and saving.
    const table = this.database.table(tableName);
    await table.delete(id);
  }

  // ID Resolver operations
  async resolveLocalId(serverId: string, entityType: string): Promise<string | null> {
    const mapping = await this.database.idMappings
      .where('[entityType+serverId]')
      .equals([entityType, serverId])
      .first();
    return mapping ? mapping.localId : null;
  }

  async resolveServerId(localId: string, entityType: string): Promise<string | null> {
    const mapping = await this.database.idMappings.get(localId);
    return mapping && mapping.entityType === entityType ? mapping.serverId : null;
  }

  async recordMapping(localId: string, serverId: string, entityType: string): Promise<void> {
    await this.database.idMappings.put({ localId, serverId, entityType });
  }
}

export const storageAdapter = new DexieStorageAdapter();
