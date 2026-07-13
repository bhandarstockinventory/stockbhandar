import { ValueObject } from '../ddd/ValueObject';
export declare class Address extends ValueObject {
    readonly street: string;
    readonly city: string;
    readonly state: string;
    readonly postalCode: string;
    readonly country: string;
    constructor(street: string, city: string, state: string, postalCode: string, country?: string);
}
export declare class Email extends ValueObject {
    readonly value: string;
    constructor(value: string);
}
export declare class Phone extends ValueObject {
    readonly value: string;
    constructor(value: string);
}
export declare class GSTIN extends ValueObject {
    readonly value: string;
    constructor(value: string);
}
export declare class HSNCode extends ValueObject {
    readonly value: string;
    constructor(value: string);
}
