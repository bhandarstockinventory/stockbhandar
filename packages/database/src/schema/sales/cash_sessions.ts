import { pgTable, varchar, timestamp, uuid, numeric } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { locations } from '../inventory/warehouses';
import { users } from '../platform/users';

export const pos_sessions = pgTable('pos_sessions', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  storeId: uuid('store_id').notNull().references(() => locations.id),
  cashierId: uuid('cashier_id').notNull().references(() => users.id),
  openingCash: numeric('opening_cash', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  closingCash: numeric('closing_cash', { precision: 19, scale: 4 }),
  status: varchar('status', { length: 50 }).notNull().default('OPEN'), // OPEN, CLOSED, RECONCILED
  openedAt: timestamp('opened_at', { withTimezone: true }).defaultNow().notNull(),
  closedAt: timestamp('closed_at', { withTimezone: true })
});
