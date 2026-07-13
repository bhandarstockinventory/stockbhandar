import { Money } from '@app/shared';

export interface ICurrencyService {
  format(money: Money, locale?: string): string;
  round(money: Money, decimals?: number): Money;
  allocate(money: Money, ratios: number[]): Money[];
}

export interface IExchangeRateService {
  convert(money: Money, targetCurrency: string): Promise<Money>;
}
