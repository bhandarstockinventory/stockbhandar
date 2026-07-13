import { AggregateRoot, ConflictPolicy } from '@app/platform';
export declare class TaxCategory implements AggregateRoot<{
    name: string;
    rate: number;
}> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: {
        name: string;
        rate: number;
    });
    name(): string;
    rate(): number;
    static create(id: string, name: string, rate: number, now: number): TaxCategory;
    getDomainEvents(): never[];
    clearDomainEvents(): void;
    toSnapshot(): {
        name: string;
        rate: number;
    };
    conflictPolicy(): ConflictPolicy;
}
