import { pgTable, timestamp, uuid, numeric } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { products } from '../catalog/products';
import { locations } from './warehouses';

export const stock_levels = pgTable('stock_levels', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  locationId: uuid('location_id').notNull().references(() => locations.id),
  currentQuantity: numeric('current_quantity', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  reservedQuantity: numeric('reserved_quantity', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  availableQuantity: numeric('available_quantity', { precision: 19, scale: 4 }).notNull().default('0.0000'), // current - reserved
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});
