import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
export type ReservationStatus = 'ACTIVE' | 'RELEASED' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED';
export interface ReservationState {
    readonly tenantId: string;
    readonly sourceDocumentId: string;
    readonly stockItemId: string;
    readonly quantity: Quantity;
    readonly expiresAt: number | null;
    readonly status: ReservationStatus;
}
export declare class Reservation implements AggregateRoot<ReservationState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, // UUID
    version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: ReservationState);
    tenantId(): string;
    sourceDocumentId(): string;
    stockItemId(): string;
    quantity(): Quantity;
    expiresAt(): number | null;
    status(): ReservationStatus;
    static create(id: string, tenantId: string, sourceDocumentId: string, stockItemId: string, quantity: Quantity, expiresAt: number | null, now: number): Reservation;
    isExpired(now: number): boolean;
    expire(): void;
    release(): void;
    fulfill(): void;
    cancel(): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): ReservationState;
    conflictPolicy(): ConflictPolicy;
}
//# sourceMappingURL=Reservation.d.ts.map