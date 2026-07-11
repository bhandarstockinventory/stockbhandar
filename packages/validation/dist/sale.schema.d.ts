import { z } from 'zod';
export declare const SaleItemSchema: z.ZodObject<{
    productId: z.ZodNumber;
    quantity: z.ZodNumber;
    unitPrice: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const CreateSaleSchema: z.ZodObject<{
    customerId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    sessionId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    discountAmount: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    paymentType: z.ZodDefault<z.ZodEnum<{
        cash: "cash";
        upi: "upi";
        card: "card";
        "Customer Account": "Customer Account";
    }>>;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodNumber;
        quantity: z.ZodNumber;
        unitPrice: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type SaleItemInput = z.infer<typeof SaleItemSchema>;
export type CreateSaleInput = z.infer<typeof CreateSaleSchema>;
//# sourceMappingURL=sale.schema.d.ts.map