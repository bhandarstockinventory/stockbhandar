import { ValueObject } from '../ddd/ValueObject';
export type UnitOfMeasure = 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'm' | 'cm';
export declare class Quantity extends ValueObject {
    readonly amount: number;
    readonly unit: UnitOfMeasure;
    readonly precision: number;
    constructor(amount: number, unit?: UnitOfMeasure, precision?: number);
    static fromDecimal(value: number, unit?: UnitOfMeasure, precision?: number): Quantity;
    toDecimal(): number;
    add(other: Quantity): Quantity;
    subtract(other: Quantity): Quantity;
    equals(other?: Quantity): boolean;
}
