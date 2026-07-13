export * from './types';
export * from './StorageAdapter';
export * from './LocalDomainEvents';
export * from './SyncEngine';
export * from './Protocol';

// New abstractions
export * from './contracts/CollectionDescriptor';
export * from './contracts/ILocalPersistence';
export * from './contracts/ISyncTransport';
export * from './contracts/SyncOperation';

export * from './engine/SyncPolicy';
export * from './engine/WatermarkManager';

export * from './replication/OutboundReplication';
export * from './replication/InboundReplication';
export * from './replication/ReplicationCoordinator';
export * from './replication/OrphanBuffer';

export * from './conflicts/ConflictStrategy';
export * from './conflicts/ConflictResolver';

export * from './transport/MockSyncTransport';

export * from './monitoring/SyncMetrics';
export * from './monitoring/DeadLetterMessage';

export * from './recovery/ProjectionRebuilder';
export * from './versioning/ProjectionVersionManager';

export * from './scheduler/SyncScheduler';

// Drivers
export * from './drivers/InMemoryStorageAdapter';

// Legacy compatibility shims
export * from './legacy/legacy-shim';
