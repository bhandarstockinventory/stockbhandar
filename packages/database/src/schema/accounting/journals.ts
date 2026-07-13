import { pgTable, varchar, timestamp, uuid, text } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';

export const journals = pgTable('journals', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  referenceType: varchar('reference_type', { length: 50 }).notNull(), // SALE, EXPENSE, PROCUREMENT
  referenceId: uuid('reference_id').notNull(),
  documentNumber: varchar('document_number', { length: 100 }).notNull().unique(), // JV-2026-07-000001
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});
