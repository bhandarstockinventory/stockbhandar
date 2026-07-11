/**
 * @app/repositories — Repository Abstraction Layer
 *
 * Exports typed repository interfaces and Postgres implementations.
 * Controllers consume these classes via constructor-injected DbPool.
 *
 * Adheres to: ADR-009 (Layered Architecture), ADR-006 (Tenant Scoping)
 */
export type { DbPool, DbClient, QueryResult } from './types';
export { PgProductRepository } from './postgres/PgProductRepository';
export { PgSaleRepository } from './postgres/PgSaleRepository';
export { PgInventoryRepository } from './postgres/PgInventoryRepository';
export { PgCustomerRepository } from './postgres/PgCustomerRepository';
export { PgSessionRepository } from './postgres/PgSessionRepository';
export { PgDashboardRepository } from './postgres/PgDashboardRepository';
export { PgSyncRepository } from './postgres/PgSyncRepository';
//# sourceMappingURL=index.d.ts.map