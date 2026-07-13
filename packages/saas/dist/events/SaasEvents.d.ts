import { DomainEvent } from '@app/shared';
export declare class TenantProvisioned extends DomainEvent {
    readonly businessName: string;
    constructor(id: string, businessName: string);
}
export declare class TenantSuspended extends DomainEvent {
    constructor(id: string);
}
export declare class SubscriptionRenewed extends DomainEvent {
    readonly tenantId: string;
    readonly expiresAt: number;
    constructor(id: string, tenantId: string, expiresAt: number);
}
export declare class SubscriptionGraceStarted extends DomainEvent {
    readonly tenantId: string;
    constructor(id: string, tenantId: string);
}
export declare class SubscriptionExpired extends DomainEvent {
    readonly tenantId: string;
    constructor(id: string, tenantId: string);
}
