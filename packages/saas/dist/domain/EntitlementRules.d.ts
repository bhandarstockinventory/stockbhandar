import { ValueObject } from '@app/shared';
export declare class EntitlementRules extends ValueObject {
    readonly maxUsers: number;
    readonly maxLocations: number;
    readonly maxProducts: number;
    readonly allowVariants: boolean;
    readonly allowGST: boolean;
    constructor(maxUsers: number, maxLocations: number, maxProducts: number, allowVariants: boolean, allowGST: boolean);
    static fromJson(json: any): EntitlementRules;
    toJson(): {
        maxUsers: number;
        maxLocations: number;
        maxProducts: number;
        allowVariants: boolean;
        allowGST: boolean;
    };
}
