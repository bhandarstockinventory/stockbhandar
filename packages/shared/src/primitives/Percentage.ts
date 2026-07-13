import { ValueObject } from '../ddd/ValueObject';
import { Money } from './Money';

export class Percentage extends ValueObject {
  public readonly rate: number; // e.g. 18.00 for 18%

  constructor(rate: number) {
    super();
    if (rate < 0) {
      throw new Error("Percentage rate cannot be negative");
    }
    this.rate = rate;
    Object.freeze(this);
  }

  public applyTo(money: Money): Money {
    const fraction = this.rate / 100;
    return money.multiply(fraction);
  }

  public equals(other?: Percentage): boolean {
    if (!other) return false;
    return this.rate === other.rate;
  }
}
