import { CollectionDescriptor } from './CollectionDescriptor';
export interface IPersistenceTransaction {
    commit(): Promise<void>;
    rollback(): Promise<void>;
}
export interface ILocalPersistence {
    beginTransaction(): Promise<IPersistenceTransaction>;
    save<T>(collection: CollectionDescriptor, id: string | number, entity: T): Promise<void>;
    delete(collection: CollectionDescriptor, id: string | number): Promise<void>;
    getById<T>(collection: CollectionDescriptor, id: string | number): Promise<T | null>;
    query<T>(collection: CollectionDescriptor, filter?: Record<string, unknown>): Promise<T[]>;
    stream<T>(collection: CollectionDescriptor): AsyncIterable<T>;
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
}
