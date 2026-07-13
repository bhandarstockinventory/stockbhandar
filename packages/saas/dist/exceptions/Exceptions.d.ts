import { DomainError } from '@app/shared';
export declare class TenantSuspendedException extends DomainError {
    constructor(tenantId: string);
}
export declare class QuotaExceededException extends DomainError {
    constructor(message: string);
}
export declare class ReadOnlyModeException extends DomainError {
    constructor(tenantId: string);
}
