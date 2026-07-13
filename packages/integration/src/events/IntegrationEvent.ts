import { DomainEvent, EventMetadata } from '@app/shared';

export interface IntegrationEventMetadata extends EventMetadata {
  readonly eventId: string;
  readonly eventType: string;
  readonly schemaVersion: number;
  readonly eventVersion: number;
  readonly occurredAt: number;
  readonly tenantId: string;
  readonly correlationId: string;
  readonly causationId: string;
  readonly producer: string;
  readonly [key: string]: unknown;
}

export abstract class IntegrationEvent extends DomainEvent {
  protected constructor(
    id: string,
    eventName: string,
    public readonly metadata: IntegrationEventMetadata,
    public readonly payload: any
  ) {
    super(
      eventName,
      metadata.tenantId || 'system',
      id,
      new Date(metadata.occurredAt),
      metadata
    );
  }
}
