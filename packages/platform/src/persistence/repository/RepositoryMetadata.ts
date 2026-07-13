export interface RepositoryCapabilities {
  readonly softDelete: boolean;
  readonly tenantIsolation: boolean;
  readonly optimisticConcurrency: boolean;
  readonly auditLog: boolean;
}

export interface RepositoryMetadata {
  readonly tableName: string;
  readonly aggregateName: string;
  readonly schemaVersion: number;
  readonly indexes: readonly string[];
  readonly capabilities: RepositoryCapabilities;
}
