/**
 * @app/repositories — Repository Abstraction Layer
 *
 * Exports typed repository interfaces and Postgres implementations.
 * Controllers consume these classes via constructor-injected DbPool.
 *
 * Adheres to: ADR-009 (Layered Architecture), ADR-006 (Tenant Scoping)
 */

// ─── Types ────────────────────────────────────────────────────────────
export type { DbPool, DbClient, QueryResult } from './types';

// ─── Postgres Implementations ─────────────────────────────────────────
export { PgProductRepository } from './postgres/PgProductRepository';
export { PgSaleRepository } from './postgres/PgSaleRepository';
export { PgInventoryRepository } from './postgres/PgInventoryRepository';
export { PgCustomerRepository } from './postgres/PgCustomerRepository';
export { PgSessionRepository } from './postgres/PgSessionRepository';
export { PgDashboardRepository } from './postgres/PgDashboardRepository';
export { PgSyncRepository } from './postgres/PgSyncRepository';
export { PgTeamRepository } from './postgres/PgTeamRepository';
export { PgUserRepository } from './postgres/PgUserRepository';
export { PgSupplierRepository } from './postgres/PgSupplierRepository';
export { PgSettingsRepository } from './postgres/PgSettingsRepository';
export { PgReturnRepository } from './postgres/PgReturnRepository';
export { PgReportRepository } from './postgres/PgReportRepository';
export { PgInvoiceRepository } from './postgres/PgInvoiceRepository';
export { PgExpenseRepository } from './postgres/PgExpenseRepository';
export { PgUnitRepository } from './postgres/PgUnitRepository';
export type { IUnitRepository, ICategoryRepository, IBrandRepository, ITaxRateRepository, IPriceListRepository, IProductRepository, IInventoryRepository } from './types';
export type { ICustomerRepository } from '@app/crm';
export * from './postgres/PgCategoryRepository';
export * from './postgres/PgBrandRepository';
export * from './postgres/PgTaxRateRepository';
export * from './postgres/PgPriceListRepository';

export { PostgresRepository } from './postgres/PostgresRepository';
export { DexieRepository } from './dexie/DexieRepository';

