import { pgTable, varchar, timestamp, uuid } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  planTier: varchar('plan_tier', { length: 50 }).notNull().default('STARTER'),
  status: varchar('status', { length: 50 }).notNull().default('ACTIVE'),
  startDate: timestamp('start_date', { withTimezone: true }).notNull(),
  endDate: timestamp('end_date', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});
