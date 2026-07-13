export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: string = 'INR',
    public readonly precision: number = 2
  ) {
    if (!Number.isInteger(amount)) {
      throw new Error("Money amount must be represented as an integer (e.g. cents).");
    }
  }

  static fromDecimal(value: number, currency: string = 'INR', precision: number = 2): Money {
    const factor = Math.pow(10, precision);
    return new Money(Math.round(value * factor), currency, precision);
  }

  toDecimal(): number {
    const factor = Math.pow(10, this.precision);
    return this.amount / factor;
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) throw new Error("Currency mismatch");
    return new Money(this.amount + other.amount, this.currency, this.precision);
  }

  subtract(other: Money): Money {
    if (this.currency !== other.currency) throw new Error("Currency mismatch");
    return new Money(this.amount - other.amount, this.currency, this.precision);
  }

  multiply(multiplier: number): Money {
    return new Money(Math.round(this.amount * multiplier), this.currency, this.precision);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }
}

export type UnitOfMeasure = 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'm' | 'cm';

export class Quantity {
  constructor(
    public readonly amount: number, // Stored as integer representation if precision > 0
    public readonly unit: UnitOfMeasure = 'pcs',
    public readonly precision: number = 0 // PCs usually 0 precision, Kg might be 3
  ) {}

  static fromDecimal(value: number, unit: UnitOfMeasure = 'pcs', precision: number = 0): Quantity {
    const factor = Math.pow(10, precision);
    return new Quantity(Math.round(value * factor), unit, precision);
  }

  toDecimal(): number {
    const factor = Math.pow(10, this.precision);
    return this.amount / factor;
  }

  add(other: Quantity): Quantity {
    if (this.unit !== other.unit) throw new Error("Unit mismatch");
    return new Quantity(this.amount + other.amount, this.unit, this.precision);
  }

  subtract(other: Quantity): Quantity {
    if (this.unit !== other.unit) throw new Error("Unit mismatch");
    return new Quantity(this.amount - other.amount, this.unit, this.precision);
  }
}

export type BarcodeType = 'EAN13' | 'UPC' | 'CODE128' | 'QR' | 'CUSTOM';

export class Barcode {
  constructor(
    public readonly value: string,
    public readonly type: BarcodeType = 'EAN13'
  ) {
    if (!value || value.trim() === '') {
      throw new Error("Barcode value cannot be empty");
    }
  }

  equals(other: Barcode): boolean {
    return this.value === other.value && this.type === other.type;
  }
}
