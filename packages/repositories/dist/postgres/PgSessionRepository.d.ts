import { DbPool, Logger } from '../types';
export declare class PgSessionRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    create(data: {
        businessId: number;
        userId: number;
        openingCash?: number;
    }): Promise<any>;
    getActiveSession(businessId: number, userId: number): Promise<any>;
    getSessionSummary(sessionId: number): Promise<{
        session: any;
        totalOrders: number;
        grandTotal: number;
        cashTotal: number;
        cardTotal: number;
        creditTotal: number;
        totalDiscounts: number;
        totalTax: number;
        cashIn: number;
        cashOut: number;
        openingCash: number;
        expectedCash: number;
    } | null>;
    recordCashIO(data: {
        sessionId: number;
        businessId: number;
        type: string;
        amount: number;
        reason?: string;
    }): Promise<any>;
    getCashIOHistory(sessionId: number): Promise<any[]>;
    calculateExpectedCash(sessionId: number, openingCash: number): Promise<number>;
    closeSession(sessionId: number, businessId: number, closingCash: number, expectedCash: number, closingNote?: string): Promise<any>;
}
//# sourceMappingURL=PgSessionRepository.d.ts.map