import { pgTable, varchar, timestamp, uuid, text, numeric } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';
import { products } from '../catalog/products';
import { locations } from './warehouses';
import { users } from '../platform/users';

export const inventory_transactions = pgTable('inventory_transactions', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  type: varchar('type', { length: 50 }).notNull(), // receive, adjustment, sale, transfer
  status: varchar('status', { length: 50 }).notNull().default('completed'), // pending, completed, reversed
  performedBy: uuid('performed_by').references(() => users.id),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const stock_movements = pgTable('stock_movements', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessTransactionId: uuid('business_transaction_id').notNull().references(() => inventory_transactions.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  locationId: uuid('location_id').notNull().references(() => locations.id),
  quantity: numeric('quantity', { precision: 19, scale: 4 }).notNull(), // Positive for IN, Negative for OUT
  unitCost: numeric('unit_cost', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  type: varchar('type', { length: 50 }).notNull(), // receive, sale, adjustment, return
  referenceType: varchar('reference_type', { length: 100 }), // e.g. receipt, invoice
  referenceId: varchar('reference_id', { length: 100 }),
  reason: varchar('reason', { length: 255 }),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull()
});
