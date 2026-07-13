import { DomainError } from '@app/shared';

export class ConcurrencyException extends DomainError {
  constructor(message: string) {
    super(message, 'CONCURRENCY_ERROR');
  }
}
