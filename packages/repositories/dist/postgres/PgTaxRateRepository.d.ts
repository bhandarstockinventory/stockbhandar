import type { ITaxRateRepository } from "../types";
export declare class PgTaxRateRepository implements ITaxRateRepository {
    create(businessId: any, data: any): Promise<any>;
    update(id: any, businessId: any, data: any): Promise<any>;
    findById(id: any, businessId: any): Promise<any>;
    findAll(businessId: any, search?: string): Promise<any[]>;
    archive(id: any, businessId: any): Promise<void>;
}
//# sourceMappingURL=PgTaxRateRepository.d.ts.map