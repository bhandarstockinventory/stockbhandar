import { DbPool, SupplierRepository, Logger } from '../types';
export declare class PgSupplierRepository implements SupplierRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    createSupplier(businessId: number, data: any): Promise<any>;
    getSuppliers(businessId: number): Promise<any[]>;
    getSupplierById(id: number, businessId: number): Promise<any>;
    updateSupplier(id: number, businessId: number, data: any): Promise<any>;
    private generatePONumber;
    createPO(businessId: number, userId: number, data: any): Promise<any>;
    getPOs(businessId: number, status?: string, limit?: number, offset?: number): Promise<any[]>;
    getPOById(id: number, businessId: number): Promise<any>;
    receivePO(id: number, businessId: number): Promise<boolean>;
}
//# sourceMappingURL=PgSupplierRepository.d.ts.map