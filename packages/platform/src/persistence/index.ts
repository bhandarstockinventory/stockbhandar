export type ConflictPolicy = 'ServerWins' | 'ClientWins' | 'Merge' | 'Immutable' | 'Manual' | 'Ignore';

export interface AggregateRoot<T> {
  id: string; // The local ID (UUID)
  serverId?: string; // The backend ID (if synced)
  version: number;
  isDeleted: boolean;
  createdAt: number;
  updatedAt: number;

  getDomainEvents(): any[];
  clearDomainEvents(): void;
  toSnapshot(): T;
  conflictPolicy(): ConflictPolicy;
}


export interface EntitySerializer<T, S> {
  serialize(aggregate: T): S;
  deserialize(snapshot: S): T;
}

export interface IdMap {
  localId: string;
  serverId: string;
  entityType: string;
}

export interface IIdResolver {
  resolveLocalId(serverId: string, entityType: string): Promise<string | null>;
  resolveServerId(localId: string, entityType: string): Promise<string | null>;
  recordMapping(localId: string, serverId: string, entityType: string): Promise<void>;
}

export interface Migration {
  version: number;
  name: string;
  up(storage: any): Promise<void>;
}

export interface StorageAdapter {
  // Key-Value style direct storage
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  
  // Generic entity operations
  getEntity<T>(tableName: string, id: string): Promise<T | null>;
  getAllEntities<T>(tableName: string): Promise<T[]>;
  saveEntity<T>(tableName: string, entity: T): Promise<void>;
  deleteEntity(tableName: string, id: string): Promise<void>; // soft delete implementation dependent on table
}

export * from './ITransaction';
export * from './UnitOfWork';
export * from './EventStore';
export * from './Outbox';
export * from './ISnapshotStore';
export * from './DeviceSequencer';
export * from './doubles/InMemoryTransaction';
export * from './doubles/InMemoryEventStore';
export * from './doubles/InMemoryOutbox';
export * from './doubles/InMemoryUnitOfWork';
export * from './doubles/FaultInjectingUnitOfWork';
export * from './doubles/InMemorySnapshotStore';

export * from './repository/Mapper';
export * from './repository/RepositoryMetadata';
export * from './repository/ConcurrencyException';
export * from './repository/Specification';
export * from './repository/IRepository';
export * from './repository/IProjectionRepository';
export * from './repository/RepositoryRegistry';
export * from './repository/RepositoryDecorators';

