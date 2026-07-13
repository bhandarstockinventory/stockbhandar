import { pgTable, varchar, boolean, timestamp, uuid, integer, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';

export const locations = pgTable('locations', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull().default('store'), // store, warehouse, virtual
  locationCode: varchar('location_code', { length: 100 }).notNull(), // business key (e.g. WH-01)
  address: text('address'),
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
    codeIdx: uniqueIndex('idx_locations_code').on(table.tenantId, table.locationCode)
  };
});
