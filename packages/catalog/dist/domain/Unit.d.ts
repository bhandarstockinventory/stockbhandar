import { AggregateRoot, ConflictPolicy } from '@app/platform';
export interface UnitState {
    readonly name: string;
    readonly code: string;
    readonly baseUnitId: string | null;
    readonly conversionRatio: number;
    readonly fractionalPrecision: number;
}
export declare class Unit implements AggregateRoot<UnitState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    constructor(id: string, version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: UnitState);
    name(): string;
    code(): string;
    baseUnitId(): string | null;
    conversionRatio(): number;
    fractionalPrecision(): number;
    static create(id: string, name: string, code: string, baseUnitId: string | null, conversionRatio: number, fractionalPrecision: number, now: number): Unit;
    getDomainEvents(): never[];
    clearDomainEvents(): void;
    toSnapshot(): {
        name: string;
        code: string;
        baseUnitId: string | null;
        conversionRatio: number;
        fractionalPrecision: number;
    };
    conflictPolicy(): ConflictPolicy;
}
