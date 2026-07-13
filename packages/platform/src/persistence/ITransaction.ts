export enum IsolationLevel {
  ReadCommitted = 'READ_COMMITTED',
  RepeatableRead = 'REPEATABLE_READ',
  Serializable = 'SERIALIZABLE',
}

export interface TransactionOptions {
  readonly isolationLevel?: IsolationLevel;
  readonly timeoutMs?: number;
}

export interface ITransaction {
  readonly id: string;
  readonly isActive: boolean;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  dispose(): Promise<void>;
}
