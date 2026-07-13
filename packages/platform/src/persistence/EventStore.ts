import { ITransaction } from './ITransaction';

export interface StoredEvent {
  readonly id: string;
  readonly tenantId: string;
  readonly aggregateId: string;
  readonly aggregateType: string;
  readonly version: number;
  readonly eventType: string;
  readonly payload: unknown;
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly correlationId?: string;
  readonly causationId?: string;
  readonly occurredAt: number;
  readonly serverSequence?: number;
}

export interface StreamOptions {
  readonly fromServerSequence?: number;
  readonly toServerSequence?: number;
  readonly batchSize?: number;
}

export interface IEventStore {
  appendEvents(
    aggregateId: string,
    expectedVersion: number,
    events: StoredEvent[],
    transaction?: ITransaction
  ): Promise<void>;
  getEventsForAggregate(aggregateId: string): Promise<StoredEvent[]>;
  getAllEvents(fromServerSequence?: number): Promise<StoredEvent[]>;
  stream(options?: StreamOptions): AsyncIterable<StoredEvent>;
}
