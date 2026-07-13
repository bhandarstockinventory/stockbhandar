import { ValueObject } from '../ddd/ValueObject';

export type UnitOfMeasure = 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'm' | 'cm';

export class Quantity extends ValueObject {
  public readonly amount: number;
  public readonly unit: UnitOfMeasure;
  public readonly precision: number;

  constructor(amount: number, unit: UnitOfMeasure = 'pcs', precision: number = 0) {
    super();
    if (!Number.isInteger(amount)) {
      throw new Error("Quantity amount must be represented as an integer based on the precision factor.");
    }
    this.amount = amount;
    this.unit = unit;
    this.precision = precision;
    Object.freeze(this);
  }

  public static fromDecimal(value: number, unit: UnitOfMeasure = 'pcs', precision: number = 0): Quantity {
    const factor = Math.pow(10, precision);
    return new Quantity(Math.round(value * factor), unit, precision);
  }

  public toDecimal(): number {
    const factor = Math.pow(10, this.precision);
    return this.amount / factor;
  }

  public add(other: Quantity): Quantity {
    if (this.unit !== other.unit) throw new Error("Unit mismatch");
    return new Quantity(this.amount + other.amount, this.unit, this.precision);
  }

  public subtract(other: Quantity): Quantity {
    if (this.unit !== other.unit) throw new Error("Unit mismatch");
    return new Quantity(this.amount - other.amount, this.unit, this.precision);
  }

  public equals(other?: Quantity): boolean {
    if (!other) return false;
    return this.amount === other.amount && this.unit === other.unit && this.precision === other.precision;
  }
}
