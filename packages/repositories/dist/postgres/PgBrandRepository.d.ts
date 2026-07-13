import type { IBrandRepository } from "../types";
export declare class PgBrandRepository implements IBrandRepository {
    create(businessId: any, data: any): Promise<any>;
    update(id: any, businessId: any, data: any): Promise<any>;
    findById(id: any, businessId: any): Promise<any>;
    findAll(businessId: any, search?: string): Promise<any[]>;
    archive(id: any, businessId: any): Promise<void>;
}
//# sourceMappingURL=PgBrandRepository.d.ts.map