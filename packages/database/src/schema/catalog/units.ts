import { pgTable, varchar, boolean, timestamp, uuid, integer } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';

export const units = pgTable('units', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  name: varchar('name', { length: 100 }).notNull(), // e.g. "Kilogram"
  abbreviation: varchar('abbreviation', { length: 20 }).notNull(), // e.g. "kg"
  precision: integer('precision').notNull().default(0), // decimal digits (e.g. 3 for grams)
  isActive: boolean('is_active').notNull().default(true),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  
  createdBy: uuid('created_by'),
  updatedBy: uuid('updated_by'),
  deletedBy: uuid('deleted_by')
});
