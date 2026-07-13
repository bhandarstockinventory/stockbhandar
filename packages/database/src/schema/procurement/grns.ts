import { pgTable, varchar, timestamp, uuid, integer, text, numeric } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';
import { suppliers } from './suppliers';
import { purchase_orders, purchase_order_items } from './purchase_orders';
import { users } from '../platform/users';
import { products } from '../catalog/products';

export const goods_receipts = pgTable('goods_receipts', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  supplierId: uuid('supplier_id').notNull().references(() => suppliers.id),
  purchaseOrderId: uuid('purchase_order_id').references(() => purchase_orders.id),
  documentNumber: varchar('document_number', { length: 100 }).notNull().unique(), // GRN-2026-07-000008
  status: varchar('status', { length: 50 }).notNull().default('draft'), // draft, received, inspected, completed, cancelled
  qualityInspectionStatus: varchar('quality_inspection_status', { length: 50 }).notNull().default('pending'), // pending, passed, failed, partial
  notes: text('notes'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const goods_receipt_items = pgTable('goods_receipt_items', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  goodsReceiptId: uuid('goods_receipt_id').notNull().references(() => goods_receipts.id, { onDelete: 'cascade' }),
  purchaseOrderItemId: uuid('purchase_order_item_id').references(() => purchase_order_items.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  receivedQuantity: numeric('received_quantity', { precision: 19, scale: 4 }).notNull(),
  acceptedQuantity: numeric('accepted_quantity', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  rejectedQuantity: numeric('rejected_quantity', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  unitCost: numeric('unit_cost', { precision: 19, scale: 4 }).notNull(), // actual landing cost
  lineTotal: numeric('line_total', { precision: 19, scale: 4 }).notNull()
});
