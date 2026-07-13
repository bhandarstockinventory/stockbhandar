import { ValueObject } from '@app/shared';

export class BillingInterval extends ValueObject {
  constructor(public readonly value: 'MONTHLY' | 'YEARLY') {
    super();
  }

  public static monthly(): BillingInterval {
    return new BillingInterval('MONTHLY');
  }

  public static yearly(): BillingInterval {
    return new BillingInterval('YEARLY');
  }
}
