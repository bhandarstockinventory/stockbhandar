import { DomainEvent } from '@app/shared';
import { AggregateRoot } from '@app/platform';
export type ConflictResolution = 'APPLY_INBOUND' | 'REJECT_INBOUND' | 'MERGE' | 'DEFER' | 'RETRY';
export interface IConflictStrategy {
    resolve(inboundEvent: DomainEvent, localAggregate: AggregateRoot<any>): ConflictResolution;
}
export declare class ServerWinsStrategy implements IConflictStrategy {
    resolve(): ConflictResolution;
}
export declare class ClientWinsStrategy implements IConflictStrategy {
    resolve(): ConflictResolution;
}
export declare class DeferStrategy implements IConflictStrategy {
    resolve(): ConflictResolution;
}
export declare class RetryStrategy implements IConflictStrategy {
    resolve(): ConflictResolution;
}
