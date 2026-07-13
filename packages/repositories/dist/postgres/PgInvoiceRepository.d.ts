import { DbPool, InvoiceRepository, Logger } from '../types';
export declare class PgInvoiceRepository implements InvoiceRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    private generateInvoiceNumber;
    private calculateGstSplit;
    createInvoice(businessId: number, data: any): Promise<any>;
    getInvoices(businessId: number, status?: string, limit?: number, offset?: number): Promise<any[]>;
    getInvoiceById(id: number, businessId: number): Promise<any>;
    generateFromSale(saleId: number, businessId: number): Promise<any>;
}
//# sourceMappingURL=PgInvoiceRepository.d.ts.map