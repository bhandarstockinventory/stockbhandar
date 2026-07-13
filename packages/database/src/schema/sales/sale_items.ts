import { pgTable, varchar, uuid, numeric } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { sales } from './sales';
import { products } from '../catalog/products';

export const sale_items = pgTable('sale_items', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  saleId: uuid('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').notNull().references(() => products.id),
  quantity: numeric('quantity', { precision: 19, scale: 4 }).notNull(),
  unitPrice: numeric('unit_price', { precision: 19, scale: 4 }).notNull(),
  costPrice: numeric('cost_price', { precision: 19, scale: 4 }).notNull().default('0.0000'), // locked cost price for margins
  lineTotal: numeric('line_total', { precision: 19, scale: 4 }).notNull(),
  taxAmount: numeric('tax_amount', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  discountAmount: numeric('discount_amount', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  hsnCode: varchar('hsn_code', { length: 10 })
});
