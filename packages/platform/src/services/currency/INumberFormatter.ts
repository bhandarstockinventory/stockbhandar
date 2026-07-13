import { Money } from '@app/shared';

export interface INumberFormatter {
  formatMoney(money: Money, locale?: string): string;
  formatInteger(value: number, locale?: string): string;
  formatDecimal(value: number, decimals?: number, locale?: string): string;
  formatQuantity(quantity: number, decimals?: number, locale?: string): string;
  formatPercent(percent: number, decimals?: number, locale?: string): string;
}
