import { ITransaction } from './ITransaction';

export type OutboxState = 'PENDING' | 'PROCESSED' | 'FAILED';

export interface OutboxMessage {
  readonly id: string; // primary key UUID
  readonly eventId: string; // references StoredEvent.id
  readonly eventType: string;
  readonly aggregateId: string;
  readonly payload: unknown;
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly state: OutboxState;
  readonly retryCount: number;
  readonly createdAt: number;
}

export interface OutboxOptions {
  readonly maxRetries?: number;
  readonly retentionDays?: number;
  readonly batchSize?: number;
}

export interface IOutbox {
  appendMessages(messages: OutboxMessage[], transaction?: ITransaction): Promise<void>;
  getPendingMessages(options?: OutboxOptions): Promise<OutboxMessage[]>;
  markAsProcessed(messageIds: string[], transaction?: ITransaction): Promise<void>;
  markAsFailed(messageId: string, error: string, transaction?: ITransaction): Promise<void>;
}
