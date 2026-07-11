import { z } from 'zod';
export declare const CreateCustomerSchema: z.ZodObject<{
    name: z.ZodString;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    email: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export declare const RecordPaymentSchema: z.ZodObject<{
    amount: z.ZodNumber;
}, z.core.$strip>;
export type CreateCustomerInput = z.infer<typeof CreateCustomerSchema>;
export type RecordPaymentInput = z.infer<typeof RecordPaymentSchema>;
//# sourceMappingURL=customer.schema.d.ts.map