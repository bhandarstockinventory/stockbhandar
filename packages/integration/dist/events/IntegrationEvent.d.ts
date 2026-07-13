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
export declare abstract class IntegrationEvent extends DomainEvent {
    readonly metadata: IntegrationEventMetadata;
    readonly payload: any;
    protected constructor(id: string, eventName: string, metadata: IntegrationEventMetadata, payload: any);
}
