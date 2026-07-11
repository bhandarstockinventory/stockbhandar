import { z } from 'zod';
export declare const CreateProductSchema: z.ZodObject<{
    name: z.ZodString;
    sku: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    barcode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    price: z.ZodNumber;
    costPrice: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    gstPercent: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    stock: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    lowStockThreshold: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    category: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    productType: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        goods: "goods";
        service: "service";
    }>>>;
    weight: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    volume: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    internalNotes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    reference: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    tags: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    trackInventory: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        draft: "draft";
        archived: "archived";
    }>>>;
    hsnCode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    unit: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    allowFractions: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    imageUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sortOrder: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export declare const UpdateProductSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    sku: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    barcode: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    price: z.ZodOptional<z.ZodNumber>;
    costPrice: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    gstPercent: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    stock: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    lowStockThreshold: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    category: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodString>>>;
    productType: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        goods: "goods";
        service: "service";
    }>>>>;
    weight: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    volume: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    internalNotes: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    reference: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    tags: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    trackInventory: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodBoolean>>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        draft: "draft";
        archived: "archived";
    }>>>>;
    hsnCode: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    unit: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodString>>>;
    allowFractions: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodBoolean>>>;
    imageUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    sortOrder: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodNumber>>>;
}, z.core.$strip>;
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
//# sourceMappingURL=product.schema.d.ts.map