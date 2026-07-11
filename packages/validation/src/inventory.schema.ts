import { z } from 'zod';

// ─── Inventory / Stock Move Schemas ───────────────────────────────────

export const CreateStockMoveSchema = z.object({
  productId:        z.number({ error: 'Product ID is required' }).int().positive(),
  qty:              z.number({ error: 'Quantity is required' }).int().positive('Quantity must be positive'),
  sourceLocationId: z.number({ error: 'Source location is required' }).int().positive(),
  destLocationId:   z.number({ error: 'Destination location is required' }).int().positive(),
  reference:        z.string().max(100).optional(),
});

export const AdjustStockSchema = z.object({
  productId: z.number({ error: 'Product ID is required' }).int().positive(),
  change:    z.number({ error: 'Change amount is required' }).int().refine(val => val !== 0, 'Change cannot be zero'),
  reason:    z.string().max(255).optional(),
});

export type CreateStockMoveInput = z.infer<typeof CreateStockMoveSchema>;
export type AdjustStockInput = z.infer<typeof AdjustStockSchema>;
