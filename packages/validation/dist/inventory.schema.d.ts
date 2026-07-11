import { z } from 'zod';
export declare const CreateStockMoveSchema: z.ZodObject<{
    productId: z.ZodNumber;
    qty: z.ZodNumber;
    sourceLocationId: z.ZodNumber;
    destLocationId: z.ZodNumber;
    reference: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const AdjustStockSchema: z.ZodObject<{
    productId: z.ZodNumber;
    change: z.ZodNumber;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateStockMoveInput = z.infer<typeof CreateStockMoveSchema>;
export type AdjustStockInput = z.infer<typeof AdjustStockSchema>;
//# sourceMappingURL=inventory.schema.d.ts.map