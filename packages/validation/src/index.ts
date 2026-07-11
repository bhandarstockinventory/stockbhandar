/**
 * @app/validation — Central Zod Schema Registry
 *
 * All domain validation schemas and their inferred types are exported
 * from this single entry point.
 *
 * Adheres to: ADR-004 (Universal Zod Validation)
 */

// ─── Product Domain ───────────────────────────────────────────────────
export { CreateProductSchema, UpdateProductSchema } from './product.schema';
export type { CreateProductInput, UpdateProductInput } from './product.schema';

// ─── Sales Domain ─────────────────────────────────────────────────────
export { CreateSaleSchema, SaleItemSchema } from './sale.schema';
export type { CreateSaleInput, SaleItemInput } from './sale.schema';

// ─── CRM Domain ───────────────────────────────────────────────────────
export { CreateCustomerSchema, RecordPaymentSchema } from './customer.schema';
export type { CreateCustomerInput, RecordPaymentInput } from './customer.schema';

// ─── Inventory Domain ─────────────────────────────────────────────────
export { CreateStockMoveSchema, AdjustStockSchema } from './inventory.schema';
export type { CreateStockMoveInput, AdjustStockInput } from './inventory.schema';

// ─── Identity Domain ──────────────────────────────────────────────────
export { LoginSchema, RegisterSchema } from './auth.schema';
export type { LoginInput, RegisterInput } from './auth.schema';

// ─── Session Domain ───────────────────────────────────────────────────
export { OpenSessionSchema, CloseSessionSchema, CashIOSchema } from './session.schema';
export type { OpenSessionInput, CloseSessionInput, CashIOInput } from './session.schema';
