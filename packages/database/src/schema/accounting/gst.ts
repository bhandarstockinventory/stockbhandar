import { pgTable, varchar, timestamp, uuid, numeric } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';

export const gst_filings = pgTable('gst_filings', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  period: varchar('period', { length: 20 }).notNull(), // e.g., '2026-07'
  type: varchar('type', { length: 50 }).notNull(), // GSTR-1, GSTR-3B
  status: varchar('status', { length: 50 }).notNull().default('draft'), // draft, filed, error
  totalTaxableValue: numeric('total_taxable_value', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  cgstAmount: numeric('cgst_amount', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  sgstAmount: numeric('sgst_amount', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  igstAmount: numeric('igst_amount', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  filedAt: timestamp('filed_at', { withTimezone: true })
});
