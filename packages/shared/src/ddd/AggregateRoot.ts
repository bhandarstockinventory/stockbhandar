import { Entity } from './Entity';
import { DomainEvent } from '../messaging/DomainEvent';

export abstract class AggregateRoot<Id> extends Entity<Id> {
  private _domainEvents: DomainEvent[] = [];

  protected constructor(id: Id) {
    super(id);
  }

  public get domainEvents(): readonly DomainEvent[] {
    return this._domainEvents;
  }

  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }
}
