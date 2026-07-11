import { DbPool } from '../types';
export declare class PgCustomerRepository {
    private pool;
    constructor(pool: DbPool);
    create(data: {
        businessId: number;
        name: string;
        phone?: string | null;
        email?: string | null;
    }): Promise<any>;
    getAll(businessId: number): Promise<any[]>;
    recordPayment(data: {
        businessId: number;
        customerId: number;
        amount: number;
    }): Promise<any>;
    getOrders(businessId: number, customerId: number): Promise<any[]>;
    /**
     * Update customer total_due — used by CRMOnSaleCompleted handler.
     */
    updateDue(customerId: number, businessId: number, amount: number): Promise<void>;
}
//# sourceMappingURL=PgCustomerRepository.d.ts.map