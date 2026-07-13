import { DomainError } from '../ddd/DomainError';

export class Result<T> {
  private constructor(
    private readonly _isSuccess: boolean,
    private readonly _value?: T,
    private readonly _error?: DomainError
  ) {
    if (_isSuccess && _error !== undefined) {
      throw new Error("InvalidOperation: A successful result cannot contain an error.");
    }
    if (!_isSuccess && _error === undefined) {
      throw new Error("InvalidOperation: A failed result must contain an error.");
    }
    Object.freeze(this);
  }

  public get isSuccess(): boolean {
    return this._isSuccess;
  }

  public get isFailure(): boolean {
    return !this._isSuccess;
  }

  public get value(): T {
    if (!this._isSuccess) {
      throw new Error(`Cannot retrieve value from a failed result. Error: ${this._error?.message}`);
    }
    return this._value as T;
  }

  public get error(): DomainError {
    if (this._isSuccess) {
      throw new Error("Cannot retrieve error from a successful result.");
    }
    return this._error as DomainError;
  }

  public static ok<U>(value: U): Result<U> {
    return new Result<U>(true, value, undefined);
  }

  public static fail<U>(error: DomainError | string | { code: string; message: string }): Result<U> {
    const domainError = error instanceof DomainError
      ? error
      : (typeof error === 'string'
          ? new DomainError('ERROR', error)
          : new DomainError(error.code, error.message));
    return new Result<U>(false, undefined, domainError);
  }

  public map<U>(f: (val: T) => U): Result<U> {
    if (this.isFailure) {
      return Result.fail<U>(this.error);
    }
    return Result.ok<U>(f(this.value));
  }

  public flatMap<U>(f: (val: T) => Result<U>): Result<U> {
    if (this.isFailure) {
      return Result.fail<U>(this.error);
    }
    return f(this.value);
  }

  public static combine(results: Result<any>[]): Result<void> {
    for (const result of results) {
      if (result.isFailure) return Result.fail<void>(result.error);
    }
    return Result.ok<void>(undefined);
  }
}
