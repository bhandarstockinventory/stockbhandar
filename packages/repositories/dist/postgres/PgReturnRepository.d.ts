import { DbPool, ReturnRepository, Logger } from '../types';
export declare class PgReturnRepository implements ReturnRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    private getNextCreditNoteNumber;
    createReturn(businessId: number, userId: number, data: any): Promise<any>;
    getReturns(businessId: number, limit?: number, offset?: number): Promise<any[]>;
    getReturnDetail(id: number, businessId: number): Promise<any>;
}
//# sourceMappingURL=PgReturnRepository.d.ts.map