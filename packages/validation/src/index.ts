import { z } from 'zod';

export const ErrorSchema = z.object({
  message: z.string()
});
export const NotFoundErrorSchema = ErrorSchema;
export const ConflictErrorSchema = ErrorSchema;

export const CreateProductSchema = z.any();
export const UpdateProductSchema = z.any();
export const ProductQuerySchema = z.any();

export const CreateCategorySchema = z.any();
export const UpdateCategorySchema = z.any();

export const CreateUnitSchema = z.any();
export const UpdateUnitSchema = z.any();

export const CreateBrandSchema = z.any();
export const UpdateBrandSchema = z.any();

export const CreateTaxRateSchema = z.any();
export const UpdateTaxRateSchema = z.any();

export const CreatePriceListSchema = z.any();
export const UpdatePriceListSchema = z.any();
