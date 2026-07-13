import type { ICategoryRepository } from "../types";
export declare class PgCategoryRepository implements ICategoryRepository {
    create(businessId: any, data: any): Promise<any>;
    update(id: any, businessId: any, data: any): Promise<any>;
    findById(id: any, businessId: any): Promise<any>;
    findAll(businessId: any, search?: string): Promise<any[]>;
    archive(id: any, businessId: any): Promise<void>;
}
//# sourceMappingURL=PgCategoryRepository.d.ts.map