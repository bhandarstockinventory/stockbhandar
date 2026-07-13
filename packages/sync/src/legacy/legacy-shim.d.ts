export interface CreateProductDTO {
    name: string;
    sku: string;
    price: number;
    cost: number;
    categoryId?: number | string;
    brandId?: number | string;
    barcode?: string;
}
/**
 * @deprecated Deprecated shim. Use Catalog context repositories instead. Will be removed after Step 5: Catalog migration.
 */
export declare class ProductRepository {
    private persistence;
    constructor(persistence: any);
    create(data: any): Promise<any>;
    getAll(): Promise<any[]>;
    getById(id: any): Promise<any>;
}
/**
 * @deprecated Deprecated shim. Use Sales context repositories instead. Will be removed after Step 10: POS migration.
 */
export declare class SalesRepository {
    private persistence;
    constructor(persistence: any);
    create(data: any): Promise<any>;
    getAll(): Promise<any[]>;
    completeSale(data: any): Promise<any>;
}
/**
 * @deprecated Deprecated shim. Use Procurement context repositories instead. Will be removed after Step 7: Procurement migration.
 */
export declare class ProcurementRepository {
    private persistence;
    constructor(persistence: any);
    create(data: any): Promise<any>;
    getAll(): Promise<any[]>;
    getAllSuppliers(): Promise<any[]>;
    receiveGoods(data: any): Promise<any>;
}
