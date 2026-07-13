import { ILocalPersistence, IPersistenceTransaction } from '../contracts/ILocalPersistence';
import { CollectionDescriptor } from '../contracts/CollectionDescriptor';

class MockTransaction implements IPersistenceTransaction {
  async commit(): Promise<void> {}
  async rollback(): Promise<void> {}
}

export class InMemoryStorageAdapter implements ILocalPersistence {
  private kv = new Map<string, string>();
  private store = new Map<string, Map<string | number, any>>();

  async beginTransaction(): Promise<IPersistenceTransaction> {
    return new MockTransaction();
  }

  async save<T>(collection: CollectionDescriptor, id: string | number, entity: T): Promise<void> {
    if (!this.store.has(collection.name)) {
      this.store.set(collection.name, new Map());
    }
    this.store.get(collection.name)!.set(id, entity);
  }

  async delete(collection: CollectionDescriptor, id: string | number): Promise<void> {
    if (this.store.has(collection.name)) {
      this.store.get(collection.name)!.delete(id);
    }
  }

  async getById<T>(collection: CollectionDescriptor, id: string | number): Promise<T | null> {
    if (!this.store.has(collection.name)) return null;
    return this.store.get(collection.name)!.get(id) || null;
  }

  async query<T>(collection: CollectionDescriptor, filter?: Record<string, unknown>): Promise<T[]> {
    if (!this.store.has(collection.name)) return [];
    const all = Array.from(this.store.get(collection.name)!.values());
    if (!filter) return all;
    return all.filter((item: any) => {
      for (const key of Object.keys(filter)) {
        if (item[key] !== filter[key]) return false;
      }
      return true;
    });
  }

  async *stream<T>(collection: CollectionDescriptor): AsyncIterable<T> {
    if (this.store.has(collection.name)) {
      for (const item of this.store.get(collection.name)!.values()) {
        yield item;
      }
    }
  }

  async get(key: string): Promise<string | null> {
    return this.kv.get(key) || null;
  }

  async set(key: string, value: string): Promise<void> {
    this.kv.set(key, value);
  }
}
