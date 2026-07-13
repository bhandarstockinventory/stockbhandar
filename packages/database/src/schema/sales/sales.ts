import { pgTable, varchar, timestamp, uuid, integer, numeric, uniqueIndex } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { locations } from '../inventory/warehouses';
import { users } from '../platform/users';
import { customers } from '../crm/customers';
import { pos_sessions } from './cash_sessions';
import { inventory_transactions } from '../inventory/stock_movements';

export const sales = pgTable('sales', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  storeId: uuid('store_id').notNull().references(() => locations.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  customerId: uuid('customer_id').references(() => customers.id),
  registerSessionId: uuid('register_session_id').notNull().references(() => pos_sessions.id),
  terminalId: varchar('terminal_id', { length: 100 }),
  businessTransactionId: uuid('business_transaction_id').notNull().references(() => inventory_transactions.id),
  idempotencyKey: varchar('idempotency_key', { length: 100 }).notNull(),
  
  subtotal: numeric('subtotal', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  taxTotal: numeric('tax_total', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  discountTotal: numeric('discount_total', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  total: numeric('total', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  
  status: varchar('status', { length: 50 }).notNull().default('completed'), // completed, refunded, cancelled
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => {
  return {
    idempIdx: uniqueIndex('idx_sales_idempotency').on(table.tenantId, table.idempotencyKey)
  };
});
