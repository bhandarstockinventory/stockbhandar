import { AggregateRoot, ConflictPolicy } from '@app/platform';
export declare class Brand implements AggregateRoot<{
    name: string;
}> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: {
        name: string;
    });
    name(): string;
    static create(id: string, name: string, now: number): Brand;
    getDomainEvents(): never[];
    clearDomainEvents(): void;
    toSnapshot(): {
        name: string;
    };
    conflictPolicy(): ConflictPolicy;
}
