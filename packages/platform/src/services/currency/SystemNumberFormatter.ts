import { Money } from '@app/shared';
import { INumberFormatter } from './INumberFormatter';

export class SystemNumberFormatter implements INumberFormatter {
  public formatMoney(money: Money, locale = 'en-IN'): string {
    const amount = money.amount / 100;
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: money.currency
    }).format(amount);
  }

  public formatInteger(value: number, locale = 'en-IN'): string {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
  }

  public formatDecimal(value: number, decimals = 2, locale = 'en-IN'): string {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  }

  public formatQuantity(quantity: number, decimals = 2, locale = 'en-IN'): string {
    return this.formatDecimal(quantity, decimals, locale);
  }

  public formatPercent(percent: number, decimals = 2, locale = 'en-IN'): string {
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(percent / 100);
  }
}
