import { ValueObject } from '../ddd/ValueObject';

export class Money extends ValueObject {
  public readonly amount: number; // Stored as integer cents/lowest unit
  public readonly currency: string;
  public readonly precision: number;

  constructor(amount: number, currency: string = 'INR', precision: number = 4) {
    super();
    if (!Number.isInteger(amount)) {
      throw new Error("Money amount must be represented as an integer (e.g. cents).");
    }
    if (!currency || currency.trim() === '') {
      throw new Error("Money currency code cannot be empty");
    }
    this.amount = amount;
    this.currency = currency.toUpperCase();
    this.precision = precision;
    Object.freeze(this);
  }

  public static fromDecimal(value: number, currency: string = 'INR', precision: number = 4): Money {
    const factor = Math.pow(10, precision);
    return new Money(Math.round(value * factor), currency, precision);
  }

  public static fromMinorUnits(amount: number, currency: string = 'INR', precision: number = 4): Money {
    return new Money(amount, currency, precision);
  }

  public toDecimal(): number {
    const factor = Math.pow(10, this.precision);
    return this.amount / factor;
  }

  public add(other: Money): Money {
    if (this.currency !== other.currency) throw new Error("Currency mismatch");
    return new Money(this.amount + other.amount, this.currency, this.precision);
  }

  public subtract(other: Money): Money {
    if (this.currency !== other.currency) throw new Error("Currency mismatch");
    return new Money(this.amount - other.amount, this.currency, this.precision);
  }

  public multiply(multiplier: number): Money {
    return new Money(Math.round(this.amount * multiplier), this.currency, this.precision);
  }

  public equals(other?: Money): boolean {
    if (!other) return false;
    return this.amount === other.amount && this.currency === other.currency && this.precision === other.precision;
  }
}
