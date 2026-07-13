import { DomainEvent } from '@app/shared';
import { AggregateRoot } from '@app/platform';
export type ConflictResolution = 'APPLY_INBOUND' | 'REJECT_INBOUND' | 'MERGE';
export interface IConflictResolver {
    resolve(inboundEvent: DomainEvent, localAggregate: AggregateRoot<any>): ConflictResolution;
}
export declare class ConflictResolver implements IConflictResolver {
    resolve(inboundEvent: DomainEvent, localAggregate: AggregateRoot<any>): ConflictResolution;
}
