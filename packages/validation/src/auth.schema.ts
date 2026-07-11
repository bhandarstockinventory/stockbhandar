import { z } from 'zod';

// ─── Auth Schemas ─────────────────────────────────────────────────────

export const LoginSchema = z.object({
  phone:    z.string().min(10, 'Phone must be at least 10 digits').max(15),
  password: z.string().min(1, 'Password is required'),
});

export const RegisterSchema = z.object({
  businessName: z.string().min(1, 'Business name is required').max(255),
  name:         z.string().min(1, 'Name is required').max(255),
  phone:        z.string().min(10, 'Phone must be at least 10 digits').max(15),
  password:     z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
