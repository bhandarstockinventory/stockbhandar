import { DomainEvent } from '@app/shared';
export declare class UserRegistered extends DomainEvent {
    readonly tenantId: string;
    readonly businessId: string;
    readonly name: string;
    readonly phone: string;
    readonly email: string | null;
    readonly role: string;
    constructor(id: string, tenantId: string, businessId: string, name: string, phone: string, email: string | null, role: string);
}
export declare class UserDeactivated extends DomainEvent {
    readonly tenantId: string;
    constructor(id: string, tenantId: string);
}
export declare class UserRoleUpdated extends DomainEvent {
    readonly tenantId: string;
    readonly role: string;
    constructor(id: string, tenantId: string, role: string);
}
export declare class SessionCreated extends DomainEvent {
    readonly userId: string;
    readonly tenantId: string;
    constructor(id: string, userId: string, tenantId: string);
}
export declare class SessionRevoked extends DomainEvent {
    readonly userId: string;
    readonly tenantId: string;
    constructor(id: string, userId: string, tenantId: string);
}
