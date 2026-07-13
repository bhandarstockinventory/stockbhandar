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
export declare abstract class DomainEvent implements Message {
    readonly eventName: string;
    readonly aggregateId: string;
    readonly id: string;
    readonly timestamp: Date;
    readonly metadata: EventMetadata;
    get eventId(): string;
    get occurredAt(): Date;
    get type(): string;
    readonly payload: any;
    protected constructor(eventName: string, aggregateId: string, id: string, timestamp?: Date, metadata?: EventMetadata);
}
