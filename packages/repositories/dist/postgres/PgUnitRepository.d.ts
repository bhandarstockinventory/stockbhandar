export interface IUnitRepository {
    create(businessId: any, data: any): Promise<any>;
    update(id: any, businessId: any, data: any): Promise<any>;
    findById(id: any, businessId: any): Promise<any>;
    findAll(businessId: any, search?: string): Promise<any[]>;
    archive(id: any, businessId: any): Promise<void>;
}
export declare class PgUnitRepository implements IUnitRepository {
    create(businessId: any, data: any): Promise<any>;
    update(id: any, businessId: any, data: any): Promise<any>;
    findById(id: any, businessId: any): Promise<any>;
    findAll(businessId: any, search?: string): Promise<any[]>;
    archive(id: any, businessId: any): Promise<void>;
}
//# sourceMappingURL=PgUnitRepository.d.ts.map