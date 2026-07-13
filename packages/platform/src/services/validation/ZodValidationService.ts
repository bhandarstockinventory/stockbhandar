import { Result, DomainError } from '@app/shared';
import { z } from 'zod';
import { IValidationService } from './IValidationService';

export class ZodValidationService implements IValidationService {
  public validate<T>(schema: unknown, data: unknown): Result<T> {
    const zodSchema = schema as z.ZodType<T>;
    const res = zodSchema.safeParse(data);
    if (res.success) {
      return Result.ok(res.data);
    }
    const message = res.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return Result.fail(new DomainError('VALIDATION_FAILED', message));
  }

  public validateOrThrow<T>(schema: unknown, data: unknown): T {
    const zodSchema = schema as z.ZodType<T>;
    return zodSchema.parse(data);
  }

  public async validateAsync<T>(schema: unknown, data: unknown): Promise<Result<T>> {
    const zodSchema = schema as z.ZodType<T>;
    const res = await zodSchema.safeParseAsync(data);
    if (res.success) {
      return Result.ok(res.data);
    }
    const message = res.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return Result.fail(new DomainError('VALIDATION_FAILED', message));
  }
}
