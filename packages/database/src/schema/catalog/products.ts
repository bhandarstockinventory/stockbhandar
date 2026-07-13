import { pgTable, varchar, text, boolean, timestamp, uuid, integer, numeric, uniqueIndex } from 'drizzle-orm/pg-core';
import { tenants, businesses } from '../platform/tenants';
import { categories } from './categories';
import { brands } from './brands';
import { units } from './units';

export const tax_rates = pgTable('tax_rates', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  name: varchar('name', { length: 255 }).notNull(),
  rate: numeric('rate', { precision: 5, scale: 2 }).notNull(), // e.g. 18.00
  type: varchar('type', { length: 50 }).notNull().default('percentage'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true })
});

export const price_lists = pgTable('price_lists', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull().default('retail'), // retail, wholesale
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true })
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  businessId: uuid('business_id').notNull().references(() => businesses.id),
  categoryId: uuid('category_id').references(() => categories.id),
  brandId: uuid('brand_id').references(() => brands.id),
  unitId: uuid('unit_id').references(() => units.id),
  taxRateId: uuid('tax_rate_id').references(() => tax_rates.id),
  name: varchar('name', { length: 255 }).notNull(),
  sku: varchar('sku', { length: 100 }).notNull(),
  description: text('description'),
  costPrice: numeric('cost_price', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  retailPrice: numeric('retail_price', { precision: 19, scale: 4 }).notNull().default('0.0000'),
  hsnCode: varchar('hsn_code', { length: 10 }),
  trackInventory: boolean('track_inventory').notNull().default(true),
  reorderLevel: numeric('reorder_level', { precision: 19, scale: 4 }).notNull().default('0.0000'),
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
    skuIdx: uniqueIndex('idx_products_sku').on(table.tenantId, table.sku)
  };
});

export const product_barcodes = pgTable('product_barcodes', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  barcode: varchar('barcode', { length: 100 }).notNull(),
  barcodeType: varchar('barcode_type', { length: 50 }).notNull().default('EAN13'),
  isPrimary: boolean('is_primary').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => {
  return {
    barcodeIdx: uniqueIndex('idx_barcodes_lookup').on(table.tenantId, table.barcode)
  };
});

export const product_prices = pgTable('product_prices', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  priceListId: uuid('price_list_id').notNull().references(() => price_lists.id),
  price: numeric('price', { precision: 19, scale: 4 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('INR'),
  minimumQuantity: numeric('minimum_quantity', { precision: 19, scale: 4 }).notNull().default('1.0000'),
  effectiveFrom: timestamp('effective_from', { withTimezone: true }).notNull().defaultNow(),
  effectiveTo: timestamp('effective_to', { withTimezone: true }),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true })
});
