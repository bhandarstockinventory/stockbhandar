import { DbPool, ExpenseRepository, Logger } from '../types';
export declare class PgExpenseRepository implements ExpenseRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    getCategories(businessId: number): Promise<any[]>;
    createCategory(businessId: number, data: any): Promise<any>;
    createExpense(businessId: number, userId: number, data: any): Promise<any>;
    getExpenses(businessId: number, query: any): Promise<any[]>;
    getExpenseSummary(businessId: number, period?: string): Promise<any>;
    deleteExpense(id: number, businessId: number): Promise<boolean>;
}
//# sourceMappingURL=PgExpenseRepository.d.ts.map