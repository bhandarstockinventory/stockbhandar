import { z } from 'zod';

// ─── Customer Schemas ─────────────────────────────────────────────────

export const CreateCustomerSchema = z.object({
  name:  z.string().min(1, 'Customer name is required').max(100),
  phone: z.string().max(20).optional().nullable(),
  email: z.string().email('Invalid email format').max(100).optional().nullable(),
});

export const RecordPaymentSchema = z.object({
  amount: z.number({ error: 'Amount is required' }).positive('Amount must be positive'),
});

export type CreateCustomerInput = z.infer<typeof CreateCustomerSchema>;
export type RecordPaymentInput = z.infer<typeof RecordPaymentSchema>;
