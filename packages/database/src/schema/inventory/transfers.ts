import { pgTable, varchar, timestamp, uuid, integer } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { locations } from './warehouses';
import { inventory_transactions } from './stock_movements';

export const stock_transfers = pgTable('stock_transfers', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessTransactionId: uuid('business_transaction_id').notNull().references(() => inventory_transactions.id),
  sourceLocationId: uuid('source_location_id').notNull().references(() => locations.id),
  destinationLocationId: uuid('destination_location_id').notNull().references(() => locations.id),
  status: varchar('status', { length: 50 }).notNull().default('draft'), // draft, pending, transit, received, cancelled
  sentAt: timestamp('sent_at', { withTimezone: true }),
  receivedAt: timestamp('received_at', { withTimezone: true }),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  
  createdBy: uuid('created_by'),
  updatedBy: uuid('updated_by'),
  deletedBy: uuid('deleted_by')
});
