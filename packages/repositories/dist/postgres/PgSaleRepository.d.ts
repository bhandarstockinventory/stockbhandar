import { DbPool } from '../types';
export declare class PgSaleRepository {
    private pool;
    constructor(pool: DbPool);
    createSale(data: {
        businessId: number;
        userId: number;
        sessionId: number;
        customerId?: number | null;
        items: {
            productId: number;
            quantity: number;
            unitPrice?: number;
        }[];
        discountAmount?: number;
        paymentType?: string;
    }): Promise<any>;
    findAll(businessId: number, options?: {
        startDate?: string;
        endDate?: string;
        limit?: number;
        offset?: number;
    }): Promise<any[]>;
    findById(id: number, businessId: number): Promise<any>;
}
//# sourceMappingURL=PgSaleRepository.d.ts.map