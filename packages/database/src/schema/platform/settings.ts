import { pgTable, varchar, uuid, integer, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { tenants, businesses } from './tenants';

export const document_sequences = pgTable('document_sequences', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  documentType: varchar('document_type', { length: 50 }).notNull(), // e.g. PO, GRN, INV
  nextSequence: integer('next_sequence').notNull().default(1)
});

export const document_formats = pgTable('document_formats', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  documentType: varchar('document_type', { length: 50 }).notNull(),
  formatString: varchar('format_string', { length: 100 }).notNull() // e.g. PO-{YYYY}-{SEQ:4}
});

export const tenant_settings = pgTable('tenant_settings', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id).unique(),
  timezone: varchar('timezone', { length: 100 }).notNull().default('UTC'),
  currencyCode: varchar('currency_code', { length: 3 }).notNull().default('INR'),
  customUnits: jsonb('custom_units').default([]), // For custom units scaling
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});
