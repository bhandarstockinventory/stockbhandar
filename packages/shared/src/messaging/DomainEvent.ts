import { Message } from './Message';

export interface EventMetadata {
  readonly eventId: string;
  readonly aggregateId: string;
  readonly aggregateType: string;
  readonly aggregateVersion: number;
  readonly correlationId: string;
  readonly causationId: string;
  readonly timestamp: number;
  readonly deviceId?: string;
  readonly storeId?: string;
  readonly userId?: string;
  readonly schemaVersion?: number;
  readonly deviceSequence?: number;
  readonly serverSequence?: number;
  readonly [key: string]: unknown;
}

export abstract class DomainEvent implements Message {
  public get eventId(): string {
    return this.id;
  }

  public get occurredAt(): Date {
    return this.timestamp;
  }

  public get type(): string {
    return this.eventName;
  }

  // Initialized to self for backward compatibility with legacy .payload property queries
  public readonly payload: any = this;

  protected constructor(
    public readonly eventName: string,
    public readonly aggregateId: string,
    public readonly id: string,
    public readonly timestamp: Date = new Date(),
    public readonly metadata: EventMetadata = {
      eventId: id,
      aggregateId,
      aggregateType: 'Unknown',
      aggregateVersion: 1,
      correlationId: id,
      causationId: id,
      timestamp: timestamp.getTime()
    }
  ) {
    if (!eventName || eventName.trim() === '') {
      throw new Error("Event name cannot be empty");
    }
    if (!aggregateId || aggregateId.trim() === '') {
      throw new Error("Aggregate ID cannot be empty");
    }
    if (!id || id.trim() === '') {
      throw new Error("Event ID cannot be empty");
    }
  }
}
