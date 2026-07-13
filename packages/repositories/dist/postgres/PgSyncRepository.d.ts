import { DbPool, Logger } from '../types';
export declare class PgSyncRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    /**
     * Retrieves all records that have changed since the provided sequence number.
     * Efficiently queries only requested tables using the `seq` index.
     */
    getChangedRecords(businessId: number, sinceSeq: number, tables: string[]): Promise<Record<string, any[]>>;
    /**
     * Gets the current global sequence number for the business.
     */
    getCurrentSequence(businessId: number): Promise<number>;
    /**
     * Checks if an idempotency key has already been processed.
     * Returns the previous result if it exists.
     */
    checkIdempotencyKey(businessId: number, key: string): Promise<any | null>;
    /**
     * Records that an idempotency key was successfully processed, storing the result.
     */
    recordIdempotencyKey(businessId: number, key: string, result: any): Promise<void>;
}
//# sourceMappingURL=PgSyncRepository.d.ts.map