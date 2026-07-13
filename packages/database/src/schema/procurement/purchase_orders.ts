import { pgTable, varchar, timestamp, uuid, integer, text, numeric } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';
import { suppliers } from './suppliers';
import { users } from '../platform/users';
import { products } from '../catalog/products';

export const purchase_orders = pgTable('purchase_orders', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  supplierId: uuid('supplier_id').notNull().references(() => suppliers.id),
  documentNumber: varchar('document_number', { length: 100 }).notNull().unique(), // PO-2026-07-000034
  status: varchar('status', { length: 50 }).notNull().default('draft'), // draft, approved, partial_receipt, completed, cancelled
  expectedDeliveryDate: timestamp('expected_delivery_date', { withTimezone: true }),
  notes: text('notes'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const purchase_order_items = pgTable('purchase_order_items', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  purchaseOrderId: uuid('purchase_order_id').notNull().references(() => purchase_orders.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').notNull().references(() => products.id),
  orderedQuantity: numeric('ordered_quantity', { precision: 19, scale: 4 }).notNull(),
  unitCost: numeric('unit_cost', { precision: 19, scale: 4 }).notNull(),
  lineTotal: numeric('line_total', { precision: 19, scale: 4 }).notNull()
});
