import { AggregateRoot, ConflictPolicy } from '@app/platform';
export declare class Category implements AggregateRoot<{
    name: string;
    parentId: string | null;
}> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: {
        name: string;
        parentId: string | null;
    });
    name(): string;
    parentId(): string | null;
    static create(id: string, name: string, parentId: string | null, now: number): Category;
    getDomainEvents(): never[];
    clearDomainEvents(): void;
    toSnapshot(): {
        name: string;
        parentId: string | null;
    };
    conflictPolicy(): ConflictPolicy;
}
