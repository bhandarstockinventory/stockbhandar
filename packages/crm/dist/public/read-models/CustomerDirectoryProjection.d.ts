import { BaseProjection, DomainEvent } from '@app/platform';
export interface CustomerDirectoryEntry {
    id: string;
    name: string;
    phone: string;
    email: string;
    loyaltyTier: string;
    lifetimeValue: number;
}
export declare class CustomerDirectoryProjection extends BaseProjection {
    private view;
    constructor();
    loadInitialState(customers: CustomerDirectoryEntry[]): void;
    handle(event: DomainEvent): Promise<void>;
    rebuild(): Promise<void>;
    getAll(): CustomerDirectoryEntry[];
    getById(id: string): CustomerDirectoryEntry | undefined;
}
