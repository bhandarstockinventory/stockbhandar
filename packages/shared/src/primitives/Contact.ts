import { ValueObject } from '../ddd/ValueObject';
import { z } from 'zod';

export class Address extends ValueObject {
  public readonly street: string;
  public readonly city: string;
  public readonly state: string;
  public readonly postalCode: string;
  public readonly country: string;

  constructor(street: string, city: string, state: string, postalCode: string, country: string = 'India') {
    super();
    if (!street || street.trim() === '') throw new Error("Street cannot be empty");
    if (!city || city.trim() === '') throw new Error("City cannot be empty");
    if (!state || state.trim() === '') throw new Error("State cannot be empty");
    if (!postalCode || postalCode.trim() === '') throw new Error("Postal code cannot be empty");

    this.street = street.trim();
    this.city = city.trim();
    this.state = state.trim();
    this.postalCode = postalCode.trim();
    this.country = country.trim();
    Object.freeze(this);
  }
}

export class Email extends ValueObject {
  public readonly value: string;

  constructor(value: string) {
    super();
    const result = z.string().email().safeParse(value);
    if (!result.success) {
      throw new Error(`Invalid email address: ${value}`);
    }
    this.value = value.toLowerCase().trim();
    Object.freeze(this);
  }
}

export class Phone extends ValueObject {
  public readonly value: string;

  constructor(value: string) {
    super();
    const clean = value.replace(/[\s\-\(\)]/g, '');
    const result = z.string().regex(/^\+?[1-9]\d{6,14}$|^[0-9]{10}$/).safeParse(clean);
    if (!result.success) {
      throw new Error(`Invalid phone number: ${value}`);
    }
    this.value = clean;
    Object.freeze(this);
  }
}

export class GSTIN extends ValueObject {
  public readonly value: string;

  constructor(value: string) {
    super();
    const clean = value.toUpperCase().trim();
    const result = z.string().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/).safeParse(clean);
    if (!result.success) {
      throw new Error(`Invalid GSTIN format: ${value}`);
    }
    this.value = clean;
    Object.freeze(this);
  }
}

export class HSNCode extends ValueObject {
  public readonly value: string;

  constructor(value: string) {
    super();
    const clean = value.trim();
    const result = z.string().regex(/^\d{2,8}$/).safeParse(clean);
    if (!result.success) {
      throw new Error(`Invalid HSN Code format: ${value}`);
    }
    this.value = clean;
    Object.freeze(this);
  }
}
