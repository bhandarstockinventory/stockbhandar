import { Entity } from './Entity';
import { DomainEvent } from '../messaging/DomainEvent';
export declare abstract class AggregateRoot<Id> extends Entity<Id> {
    private _domainEvents;
    protected constructor(id: Id);
    get domainEvents(): readonly DomainEvent[];
    protected addDomainEvent(event: DomainEvent): void;
    clearDomainEvents(): void;
}
