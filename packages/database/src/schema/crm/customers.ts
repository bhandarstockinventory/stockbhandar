import { pgTable, varchar, boolean, timestamp, uuid, integer, numeric, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';

export const customers = pgTable('customers', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }).notNull(),
  email: varchar('email', { length: 255 }),
  creditLimit: numeric('credit_limit', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  totalDue: numeric('total_due', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  loyaltyPoints: integer('loyalty_points').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  
  createdBy: uuid('created_by'),
  updatedBy: uuid('updated_by'),
  deletedBy: uuid('deleted_by')
}, (table) => {
  return {
    phoneIdx: uniqueIndex('idx_customers_phone').on(table.tenantId, table.phone)
  };
});

export const customer_ledger = pgTable('customer_ledger', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  customerId: uuid('customer_id').notNull().references(() => customers.id),
  type: varchar('type', { length: 50 }).notNull(), // charge, payment, refund, adjustment
  amount: numeric('amount', { precision: 19, scale: 4 }).notNull(), // Positive increases debt, negative decreases
  referenceType: varchar('reference_type', { length: 100 }), // e.g. sale, receipt
  referenceId: varchar('reference_id', { length: 100 }),
  reason: text('reason'),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull()
});
