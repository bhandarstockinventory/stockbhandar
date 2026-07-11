import { z } from 'zod';

// ─── Product Schemas ──────────────────────────────────────────────────

export const CreateProductSchema = z.object({
  name:               z.string().min(1, 'Product name is required').max(255),
  sku:                z.string().max(100).optional().nullable(),
  barcode:            z.string().max(100).optional().nullable(),
  price:              z.number({ error: 'Price is required' }).min(0, 'Price cannot be negative'),
  costPrice:          z.number().min(0).optional().default(0),
  gstPercent:         z.number().min(0).max(100).optional().default(0),
  stock:              z.number().int().min(0).optional().default(0),
  lowStockThreshold:  z.number().int().min(0).optional().default(10),
  category:           z.string().max(100).optional().default('General'),
  productType:        z.enum(['goods', 'service']).optional().default('goods'),
  weight:             z.number().min(0).optional().default(0),
  volume:             z.number().min(0).optional().default(0),
  description:        z.string().optional().nullable(),
  internalNotes:      z.string().optional().nullable(),
  reference:          z.string().max(100).optional().nullable(),
  tags:               z.string().optional().nullable(),
  trackInventory:     z.boolean().optional().default(true),
  status:             z.enum(['active', 'draft', 'archived']).optional().default('active'),
  hsnCode:            z.string().max(20).optional().nullable(),
  unit:               z.string().max(10).optional().default('pcs'),
  allowFractions:     z.boolean().optional().default(false),
  imageUrl:           z.string().optional().nullable(),
  sortOrder:          z.number().int().optional().default(0),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
