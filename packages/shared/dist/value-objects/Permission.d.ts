import { ValueObject } from '../ddd/ValueObject';
export declare class Permission extends ValueObject {
    readonly value: string;
    constructor(value: string);
    protected getEqualityProperties(): Generator<unknown>;
}
