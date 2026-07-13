import { Result } from '@app/shared';

export interface IValidationService {
  validate<T>(schema: unknown, data: unknown): Result<T>;
  validateOrThrow<T>(schema: unknown, data: unknown): T;
  validateAsync<T>(schema: unknown, data: unknown): Promise<Result<T>>;
}
