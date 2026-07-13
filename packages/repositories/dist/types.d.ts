/**
 * Database abstraction types for constructor injection.
 *
 * Repositories depend on these interfaces, not on `pg` directly.
 * This enables swapping PostgreSQL for SQLite, PGlite, or test mocks.
 */
export interface SyncRepository {
    getChangedRecords(businessId: number, sinceSequence: number, tables: string[]): Promise<any>;
    getCurrentSequence(businessId: number): Promise<number>;
    checkIdempotencyKey(businessId: number, key: string): Promise<any>;
    recordIdempotencyKey(businessId: number, key: string, result: any): Promise<void>;
}
export interface TeamRepository {
    logActivity(businessId: number, userId: number, action: string, entityType: string | null, entityId: number | null, details: any, ip: string | null): Promise<void>;
    getAuditLogs(businessId: number, limit: number, offset: number, action?: string, userId?: number): Promise<any[]>;
}
export interface UserRepository {
    findByPhone(phone: string, businessId?: number): Promise<any>;
    create(data: any): Promise<any>;
    findAllByBusiness(businessId: number): Promise<any[]>;
    updateRole(id: number, businessId: number, role: string): Promise<any>;
    toggleActive(id: number, businessId: number): Promise<any>;
}
export interface SupplierRepository {
    createSupplier(businessId: number, data: any): Promise<any>;
    getSuppliers(businessId: number): Promise<any[]>;
    getSupplierById(id: number, businessId: number): Promise<any>;
    updateSupplier(id: number, businessId: number, data: any): Promise<any>;
    createPO(businessId: number, userId: number, data: any): Promise<any>;
    getPOs(businessId: number, status?: string, limit?: number, offset?: number): Promise<any[]>;
    getPOById(id: number, businessId: number): Promise<any>;
    receivePO(id: number, businessId: number): Promise<boolean>;
}
export interface SettingsRepository {
    getBusinessProfile(businessId: number): Promise<any>;
    updateBusinessProfile(businessId: number, data: any): Promise<any>;
    getSubscriptionDetails(businessId: number): Promise<any>;
    getPosSettings(businessId: number): Promise<any>;
    updatePosSettings(businessId: number, data: any): Promise<any>;
    getProductSettings(businessId: number): Promise<any>;
    updateProductSettings(businessId: number, data: any): Promise<any>;
    getInvoiceSettings(businessId: number): Promise<any>;
    updateInvoiceSettings(businessId: number, data: any): Promise<any>;
}
export interface ReturnRepository {
    createReturn(businessId: number, userId: number, data: any): Promise<any>;
    getReturns(businessId: number, limit?: number, offset?: number): Promise<any[]>;
    getReturnDetail(id: number, businessId: number): Promise<any>;
}
export interface ReportRepository {
    getDailySaleData(businessId: number, sessionId: number): Promise<any>;
}
export interface InvoiceRepository {
    createInvoice(businessId: number, data: any): Promise<any>;
    getInvoices(businessId: number, status?: string, limit?: number, offset?: number): Promise<any[]>;
    getInvoiceById(id: number, businessId: number): Promise<any>;
    generateFromSale(saleId: number, businessId: number): Promise<any>;
}
export interface ExpenseRepository {
    getCategories(businessId: number): Promise<any[]>;
    createCategory(businessId: number, data: any): Promise<any>;
    createExpense(businessId: number, userId: number, data: any): Promise<any>;
    getExpenses(businessId: number, query: any): Promise<any[]>;
    getExpenseSummary(businessId: number, period?: string): Promise<any>;
    deleteExpense(id: number, businessId: number): Promise<boolean>;
}
export interface QueryResult {
    rows: any[];
    rowCount: number;
}
export interface DbClient {
    query(sql: string, params?: any[]): Promise<QueryResult>;
    release(): void;
}
export interface DbPool {
    query(sql: string, params?: any[]): Promise<QueryResult>;
    connect(): Promise<DbClient>;
}
export interface Logger {
    info(msg: string, ...args: any[]): void;
    error(msg: string, ...args: any[]): void;
    warn(msg: string, ...args: any[]): void;
    debug(msg: string, ...args: any[]): void;
}
export interface IUnitRepository {
    create(businessId: number, data: any): Promise<any>;
    update(id: number, businessId: number, data: any): Promise<any>;
    findById(id: number, businessId: number): Promise<any>;
    findAll(businessId: number, search?: string): Promise<any[]>;
    archive(id: number, businessId: number): Promise<void>;
}
export interface ICategoryRepository {
    create(businessId: number, data: any): Promise<any>;
    update(id: number, businessId: number, data: any): Promise<any>;
    findById(id: number, businessId: number): Promise<any>;
    findAll(businessId: number, search?: string): Promise<any[]>;
    archive(id: number, businessId: number): Promise<void>;
}
export interface IBrandRepository {
    create(businessId: number, data: any): Promise<any>;
    update(id: number, businessId: number, data: any): Promise<any>;
    findById(id: number, businessId: number): Promise<any>;
    findAll(businessId: number, search?: string): Promise<any[]>;
    archive(id: number, businessId: number): Promise<void>;
}
export interface ITaxRateRepository {
    create(businessId: number, data: any): Promise<any>;
    update(id: number, businessId: number, data: any): Promise<any>;
    findById(id: number, businessId: number): Promise<any>;
    findAll(businessId: number, search?: string): Promise<any[]>;
    archive(id: number, businessId: number): Promise<void>;
}
export interface IPriceListRepository {
    create(businessId: number, data: any): Promise<any>;
    update(id: number, businessId: number, data: any): Promise<any>;
    findById(id: number, businessId: number): Promise<any>;
    findAll(businessId: number, search?: string): Promise<any[]>;
    archive(id: number, businessId: number): Promise<void>;
}
import type { CatalogProduct } from '@app/catalog';
import type { StockMovement } from '@app/inventory';
export interface IProductRepository {
    save(aggregate: CatalogProduct): Promise<CatalogProduct>;
    findById(id: string, businessId: number): Promise<CatalogProduct | null>;
    findByBarcode(barcode: string, businessId: number): Promise<CatalogProduct | null>;
    findBySku(sku: string, businessId: number): Promise<CatalogProduct | null>;
}
export interface IInventoryRepository {
    recordMovement(movement: StockMovement, tx?: any): Promise<void>;
    getStockLevel(productId: string, locationId: string): Promise<any>;
}
//# sourceMappingURL=types.d.ts.map