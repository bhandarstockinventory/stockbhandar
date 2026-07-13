import { DomainEvent } from '@app/shared';

export interface IProjection {
  name: string;
  handle(event: DomainEvent): Promise<void>;
  rebuild(): Promise<void>;
}

export abstract class BaseProjection implements IProjection {
  constructor(public readonly name: string) {}

  abstract handle(event: DomainEvent): Promise<void>;

  /**
   * Rebuild the read model by replaying all historical events from the Event Store (if applicable)
   * or recalculating from current aggregates.
   */
  abstract rebuild(): Promise<void>;
}
