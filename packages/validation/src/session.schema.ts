import { z } from 'zod';

// ─── POS Session Schemas ──────────────────────────────────────────────

export const OpenSessionSchema = z.object({
  openingCash: z.number().min(0, 'Opening cash cannot be negative').optional().default(0),
});

export const CloseSessionSchema = z.object({
  closingCash: z.number({ error: 'Closing cash is required' }).min(0),
  closingNote: z.string().optional(),
});

export const CashIOSchema = z.object({
  type:   z.enum(['IN', 'OUT'], { error: 'Type must be IN or OUT' }),
  amount: z.number({ error: 'Amount is required' }).positive('Amount must be positive'),
  reason: z.string().optional(),
});

export type OpenSessionInput = z.infer<typeof OpenSessionSchema>;
export type CloseSessionInput = z.infer<typeof CloseSessionSchema>;
export type CashIOInput = z.infer<typeof CashIOSchema>;
