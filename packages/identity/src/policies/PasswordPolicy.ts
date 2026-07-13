import { InvalidPasswordException } from '../exceptions/Exceptions';

export class PasswordPolicy {
  public static validate(password: string): void {
    if (!password || password.length < 6) {
      throw new InvalidPasswordException('Password must contain at least 6 characters.');
    }
  }
}
