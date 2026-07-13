import { ConflictResolution, IConflictStrategy } from './ConflictStrategy';
export declare class ConflictResolver {
    private strategies;
    constructor();
    registerStrategy(policyName: string, strategy: IConflictStrategy): void;
    resolve(inboundEvent: any, localAggregate: any): ConflictResolution;
}
