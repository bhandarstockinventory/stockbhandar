import { DomainEvent } from '@app/shared';
import { AggregateRoot } from '@app/platform';

export type ConflictResolution = 'APPLY_INBOUND' | 'REJECT_INBOUND' | 'MERGE' | 'DEFER' | 'RETRY';

export interface IConflictStrategy {
  resolve(inboundEvent: DomainEvent, localAggregate: AggregateRoot<any>): ConflictResolution;
}

export class ServerWinsStrategy implements IConflictStrategy {
  resolve(): ConflictResolution {
    return 'APPLY_INBOUND';
  }
}

export class ClientWinsStrategy implements IConflictStrategy {
  resolve(): ConflictResolution {
    return 'REJECT_INBOUND';
  }
}

export class DeferStrategy implements IConflictStrategy {
  resolve(): ConflictResolution {
    return 'DEFER';
  }
}

export class RetryStrategy implements IConflictStrategy {
  resolve(): ConflictResolution {
    return 'RETRY';
  }
}
