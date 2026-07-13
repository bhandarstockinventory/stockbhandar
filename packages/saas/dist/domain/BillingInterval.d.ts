import { ValueObject } from '@app/shared';
export declare class BillingInterval extends ValueObject {
    readonly value: 'MONTHLY' | 'YEARLY';
    constructor(value: 'MONTHLY' | 'YEARLY');
    static monthly(): BillingInterval;
    static yearly(): BillingInterval;
}
