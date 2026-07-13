import { pgTable, varchar, timestamp, uuid, text, numeric } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';
import { sales } from './sales';

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  saleId: uuid('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
  method: varchar('method', { length: 50 }).notNull(), // cash, upi, card, customer_account
  amount: numeric('amount', { precision: 19, scale: 4 }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('completed'), // completed, refunded
  provider: varchar('provider', { length: 100 }), // e.g. PhonePe
  referenceNumber: varchar('reference_number', { length: 100 }),
  notes: text('notes'),
  receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow().notNull()
});
