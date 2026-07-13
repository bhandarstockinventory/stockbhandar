import { pgTable, varchar, timestamp, uuid, numeric } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { pos_sessions } from '../sales/cash_sessions';
import { users } from '../platform/users';

export const expenses = pgTable('expenses', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  category: varchar('category', { length: 50 }).notNull(), // RENT, SALARIES, UTILITIES, TEA_COFFEE, MISC
  amount: numeric('amount', { precision: 19, scale: 4 }).notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull(), // CASH, BANK_TRANSFER, UPI
  sessionId: uuid('session_id').references(() => pos_sessions.id), // associated shift session (if paid from cash drawer)
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});
