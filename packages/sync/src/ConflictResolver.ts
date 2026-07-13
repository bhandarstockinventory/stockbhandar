import { DomainEvent } from '@app/shared';
import { AggregateRoot, ConflictPolicy } from '@app/platform';

export type ConflictResolution = 'APPLY_INBOUND' | 'REJECT_INBOUND' | 'MERGE';

export interface IConflictResolver {
  resolve(inboundEvent: DomainEvent, localAggregate: AggregateRoot<any>): ConflictResolution;
}

export class ConflictResolver implements IConflictResolver {
  resolve(inboundEvent: DomainEvent, localAggregate: AggregateRoot<any>): ConflictResolution {
    const policy = localAggregate.conflictPolicy();

    switch (policy) {
      case 'ServerWins':
        return 'APPLY_INBOUND';
      case 'ClientWins':
        return 'REJECT_INBOUND';
      case 'Immutable':
        // If aggregate is immutable and we get an update, reject it unless it's the creation event
        if (localAggregate.version > 1) {
          return 'REJECT_INBOUND';
        }
        return 'APPLY_INBOUND';
      case 'Merge':
        // In reality, Merge logic evaluates the specific event payload against local state.
        // For demonstration, we allow it to apply sequentially if it's commutative (like StockAdjustment).
        return 'APPLY_INBOUND'; // A robust implementation routes to specific merge handlers
      case 'Ignore':
      case 'Manual':
      default:
        return 'REJECT_INBOUND';
    }
  }
}
