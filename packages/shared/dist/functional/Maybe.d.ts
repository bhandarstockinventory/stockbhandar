export declare class Maybe<T> {
    private readonly _hasValue;
    private readonly _value?;
    private constructor();
    get hasValue(): boolean;
    get hasNoValue(): boolean;
    get value(): T;
    static some<U>(value: U): Maybe<U>;
    static none<U>(): Maybe<U>;
    static from<U>(value: U | null | undefined): Maybe<U>;
    map<U>(f: (val: T) => U): Maybe<U>;
    flatMap<U>(f: (val: T) => Maybe<U>): Maybe<U>;
    getOrElse(defaultValue: T): T;
}
