import { pgTable, varchar, boolean, timestamp, uuid, integer, numeric, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';

export const suppliers = pgTable('suppliers', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  name: varchar('name', { length: 255 }).notNull(),
  contactName: varchar('contact_name', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  email: varchar('email', { length: 255 }),
  gstin: varchar('gstin', { length: 15 }),
  totalOutstanding: numeric('total_outstanding', { precision: 19, scale: 4 }).notNull().default('0.0000'), // AP balance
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
    gstinIdx: uniqueIndex('idx_suppliers_gstin').on(table.tenantId, table.gstin)
  };
});

export const supplier_ledger = pgTable('supplier_ledger', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  supplierId: uuid('supplier_id').notNull().references(() => suppliers.id),
  type: varchar('type', { length: 50 }).notNull(), // invoice, payment, debit_note, credit_note
  amount: numeric('amount', { precision: 19, scale: 4 }).notNull(), // Positive increases debt, negative decreases
  referenceType: varchar('reference_type', { length: 100 }), // e.g. grn, payment_receipt
  referenceId: varchar('reference_id', { length: 100 }),
  reason: text('reason'),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull()
});
