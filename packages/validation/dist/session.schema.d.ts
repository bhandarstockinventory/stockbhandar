import { z } from 'zod';
export declare const OpenSessionSchema: z.ZodObject<{
    openingCash: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export declare const CloseSessionSchema: z.ZodObject<{
    closingCash: z.ZodNumber;
    closingNote: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const CashIOSchema: z.ZodObject<{
    type: z.ZodEnum<{
        IN: "IN";
        OUT: "OUT";
    }>;
    amount: z.ZodNumber;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type OpenSessionInput = z.infer<typeof OpenSessionSchema>;
export type CloseSessionInput = z.infer<typeof CloseSessionSchema>;
export type CashIOInput = z.infer<typeof CashIOSchema>;
//# sourceMappingURL=session.schema.d.ts.map