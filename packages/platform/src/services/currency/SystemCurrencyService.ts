import { Money } from '@app/shared';
import { ICurrencyService } from './ICurrencyService';

export class SystemCurrencyService implements ICurrencyService {
  public format(money: Money, locale = 'en-IN'): string {
    const amount = money.amount / 100;
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: money.currency
    }).format(amount);
  }

  public round(money: Money, decimals = 2): Money {
    if (decimals >= 2) return money;
    const factor = Math.pow(10, 2 - decimals);
    const rounded = Math.round(money.amount / factor) * factor;
    return new Money(rounded, money.currency);
  }

  public allocate(money: Money, ratios: number[]): Money[] {
    const total = ratios.reduce((sum, r) => sum + r, 0);
    if (total === 0) throw new Error("Ratios sum cannot be zero");

    const amountCents = money.amount;
    let remainder = amountCents;
    const results: Money[] = [];

    for (const ratio of ratios) {
      const share = Math.floor((amountCents * ratio) / total);
      results.push(new Money(share, money.currency));
      remainder -= share;
    }

    for (let i = 0; i < remainder; i++) {
      results[i] = new Money(results[i].amount + 1, money.currency);
    }

    return results;
  }
}
