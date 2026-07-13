import type { IPriceListRepository } from "../types";
export declare class PgPriceListRepository implements IPriceListRepository {
    create(businessId: any, data: any): Promise<any>;
    update(id: any, businessId: any, data: any): Promise<any>;
    findById(id: any, businessId: any): Promise<any>;
    findAll(businessId: any, search?: string): Promise<any[]>;
    archive(id: any, businessId: any): Promise<void>;
}
//# sourceMappingURL=PgPriceListRepository.d.ts.map