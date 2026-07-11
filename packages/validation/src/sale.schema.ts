import { z } from 'zod';

// ─── Sale Schemas ─────────────────────────────────────────────────────

export const SaleItemSchema = z.object({
  productId:  z.number({ error: 'Product ID is required' }).int().positive(),
  quantity:   z.number({ error: 'Quantity is required' }).positive('Quantity must be positive'),
  unitPrice:  z.number().min(0).optional(),
});

export const CreateSaleSchema = z.object({
  customerId:     z.number().int().positive().optional().nullable(),
  sessionId:      z.number().int().positive().optional().nullable(),
  discountAmount: z.number().min(0).optional().default(0),
  paymentType:    z.enum(['cash', 'upi', 'card', 'Customer Account']).default('cash'),
  items:          z.array(SaleItemSchema).min(1, 'At least one item is required'),
});

export type SaleItemInput = z.infer<typeof SaleItemSchema>;
export type CreateSaleInput = z.infer<typeof CreateSaleSchema>;
