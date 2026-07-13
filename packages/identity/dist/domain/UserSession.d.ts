import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface UserSessionState {
    readonly userId: string;
    readonly tenantId: string;
    readonly businessId: string;
    readonly role: string;
    readonly expiresAt: number;
    readonly isRevoked: boolean;
}
export declare class UserSession implements AggregateRoot<UserSessionState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: UserSessionState);
    userId(): string;
    tenantId(): string;
    businessId(): string;
    role(): string;
    expiresAt(): number;
    isRevoked(): boolean;
    static create(id: string, userId: string, tenantId: string, businessId: string, role: string, expiresAt: number, createdAt: number): UserSession;
    revoke(): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): {
        userId: string;
        tenantId: string;
        businessId: string;
        role: string;
        expiresAt: number;
        isRevoked: boolean;
    };
    conflictPolicy(): ConflictPolicy;
}
