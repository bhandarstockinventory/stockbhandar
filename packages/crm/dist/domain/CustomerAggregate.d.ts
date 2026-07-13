import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface CustomerState {
    businessId: number;
    firstName: string;
    lastName: string;
    phone?: string;
    email?: string;
    customerNumber: string;
    taxId?: string;
    type: 'INDIVIDUAL' | 'BUSINESS';
    creditLimit: number;
    storeCredit: number;
    loyaltyTier: string;
    lifetimeValue: number;
    tags: string[];
    preferredStoreId?: string;
    preferredLanguage?: string;
}
export declare class CustomerAggregate implements AggregateRoot<CustomerState> {
    id: string;
    state: CustomerState;
    serverId?: string | undefined;
    version: number;
    isDeleted: boolean;
    createdAt: number;
    updatedAt: number;
    private events;
    constructor(id: string, state: CustomerState, serverId?: string | undefined);
    static create(id: string, state: CustomerState): CustomerAggregate;
    static reconstitute(data: CustomerState & {
        id: string;
        version?: number;
    }): CustomerAggregate;
    updateProfile(updates: Partial<Pick<CustomerState, 'firstName' | 'lastName' | 'phone' | 'email' | 'taxId' | 'type' | 'tags' | 'preferredStoreId' | 'preferredLanguage'>>): void;
    addNote(content: string, authorId: number): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): CustomerState;
    conflictPolicy(): ConflictPolicy;
}
