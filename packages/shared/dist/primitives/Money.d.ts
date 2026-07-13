import { ValueObject } from '../ddd/ValueObject';
export declare class Money extends ValueObject {
    readonly amount: number;
    readonly currency: string;
    readonly precision: number;
    constructor(amount: number, currency?: string, precision?: number);
    static fromDecimal(value: number, currency?: string, precision?: number): Money;
    static fromMinorUnits(amount: number, currency?: string, precision?: number): Money;
    toDecimal(): number;
    add(other: Money): Money;
    subtract(other: Money): Money;
    multiply(multiplier: number): Money;
    equals(other?: Money): boolean;
}
