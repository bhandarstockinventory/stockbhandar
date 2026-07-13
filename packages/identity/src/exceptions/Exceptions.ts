import { DomainError } from '@app/shared';

export class DuplicatePhoneException extends DomainError {
  constructor(phone: string) {
    super(`Phone number ${phone} is already registered.`, 'DUPLICATE_PHONE');
  }
}

export class InvalidCredentialsException extends DomainError {
  constructor() {
    super('Invalid credentials.', 'INVALID_CREDENTIALS');
  }
}

export class InactiveUserException extends DomainError {
  constructor(userId: string) {
    super(`User ${userId} is inactive.`, 'INACTIVE_USER');
  }
}

export class InvalidPasswordException extends DomainError {
  constructor(message: string) {
    super(message, 'INVALID_PASSWORD');
  }
}

export class InvalidPhoneException extends DomainError {
  constructor(message: string) {
    super(message, 'INVALID_PHONE');
  }
}
