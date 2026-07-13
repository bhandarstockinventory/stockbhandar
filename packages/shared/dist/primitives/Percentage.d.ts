import { ValueObject } from '../ddd/ValueObject';
import { Money } from './Money';
export declare class Percentage extends ValueObject {
    readonly rate: number;
    constructor(rate: number);
    applyTo(money: Money): Money;
    equals(other?: Percentage): boolean;
}
