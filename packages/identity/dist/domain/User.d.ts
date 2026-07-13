import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Role } from '@app/shared';
export interface UserState {
    readonly tenantId: string;
    readonly businessId: string;
    readonly name: string;
    readonly phone: string;
    readonly email: string | null;
    readonly passwordHash: string;
    readonly role: Role;
    readonly isActive: boolean;
}
export declare class User implements AggregateRoot<UserState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    serverId?: string;
    private _domainEvents;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: UserState);
    tenantId(): string;
    businessId(): string;
    name(): string;
    phone(): string;
    email(): string | null;
    passwordHash(): string;
    role(): Role;
    isActive(): boolean;
    static register(id: string, tenantId: string, businessId: string, name: string, phone: string, email: string | null, passwordHash: string, role: Role, createdAt: number): User;
    deactivate(): void;
    changeRole(newRole: Role): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): {
        tenantId: string;
        businessId: string;
        name: string;
        phone: string;
        email: string | null;
        passwordHash: string;
        role: Role;
        isActive: boolean;
    };
    conflictPolicy(): ConflictPolicy;
}
