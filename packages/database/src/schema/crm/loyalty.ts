import { pgTable, varchar, timestamp, uuid, integer, numeric, boolean } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { customers } from './customers';

export const loyalty_programs = pgTable('loyalty_programs', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  pointsPerRupee: numeric('points_per_rupee', { precision: 19, scale: 4 }).notNull().default('0.0100'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const loyalty_transactions = pgTable('loyalty_transactions', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  customerId: uuid('customer_id').notNull().references(() => customers.id),
  points: integer('points').notNull(), // Positive earned, negative redeemed
  occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull()
});
