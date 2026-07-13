import { DomainError } from '@app/shared';
export declare class DuplicatePhoneException extends DomainError {
    constructor(phone: string);
}
export declare class InvalidCredentialsException extends DomainError {
    constructor();
}
export declare class InactiveUserException extends DomainError {
    constructor(userId: string);
}
export declare class InvalidPasswordException extends DomainError {
    constructor(message: string);
}
export declare class InvalidPhoneException extends DomainError {
    constructor(message: string);
}
