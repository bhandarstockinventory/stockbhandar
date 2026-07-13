import { DomainError } from '../ddd/DomainError';
export declare class Result<T> {
    private readonly _isSuccess;
    private readonly _value?;
    private readonly _error?;
    private constructor();
    get isSuccess(): boolean;
    get isFailure(): boolean;
    get value(): T;
    get error(): DomainError;
    static ok<U>(value: U): Result<U>;
    static fail<U>(error: DomainError | string | {
        code: string;
        message: string;
    }): Result<U>;
    map<U>(f: (val: T) => U): Result<U>;
    flatMap<U>(f: (val: T) => Result<U>): Result<U>;
    static combine(results: Result<any>[]): Result<void>;
}
