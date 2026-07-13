import { InvalidPhoneException } from '../exceptions/Exceptions';

export class PhonePolicy {
  public static validate(phone: string): void {
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      throw new InvalidPhoneException('Invalid phone number format.');
    }
  }
}
