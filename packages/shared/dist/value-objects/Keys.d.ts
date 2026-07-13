import { ValueObject } from '../ddd/ValueObject';
export declare class FeatureKey extends ValueObject {
    readonly value: string;
    constructor(value: string);
    protected getEqualityProperties(): Generator<unknown>;
}
export declare class SettingKey extends ValueObject {
    readonly value: string;
    constructor(value: string);
    protected getEqualityProperties(): Generator<unknown>;
}
export declare class SequenceKey extends ValueObject {
    readonly value: string;
    constructor(value: string);
    protected getEqualityProperties(): Generator<unknown>;
}
