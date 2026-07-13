export class Maybe<T> {
  private constructor(
    private readonly _hasValue: boolean,
    private readonly _value?: T
  ) {
    Object.freeze(this);
  }

  public get hasValue(): boolean {
    return this._hasValue;
  }

  public get hasNoValue(): boolean {
    return !this._hasValue;
  }

  public get value(): T {
    if (!this._hasValue) {
      throw new Error("Cannot retrieve value from a None Maybe.");
    }
    return this._value as T;
  }

  public static some<U>(value: U): Maybe<U> {
    if (value === null || value === undefined) {
      throw new Error("Maybe.some cannot accept null or undefined. Use Maybe.none() or Maybe.from()");
    }
    return new Maybe<U>(true, value);
  }

  public static none<U>(): Maybe<U> {
    return new Maybe<U>(false, undefined);
  }

  public static from<U>(value: U | null | undefined): Maybe<U> {
    if (value === null || value === undefined) {
      return Maybe.none<U>();
    }
    return Maybe.some<U>(value);
  }

  public map<U>(f: (val: T) => U): Maybe<U> {
    if (this.hasNoValue) {
      return Maybe.none<U>();
    }
    return Maybe.some<U>(f(this.value));
  }

  public flatMap<U>(f: (val: T) => Maybe<U>): Maybe<U> {
    if (this.hasNoValue) {
      return Maybe.none<U>();
    }
    return f(this.value);
  }

  public getOrElse(defaultValue: T): T {
    return this._hasValue ? (this._value as T) : defaultValue;
  }
}
