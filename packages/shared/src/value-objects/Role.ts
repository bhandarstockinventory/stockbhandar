import { ValueObject } from '../ddd/ValueObject';

export class Role extends ValueObject {
  constructor(public readonly value: string) {
    super();
    if (!/^[A-Z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid Role format: ${value}`);
    }
  }

  protected *getEqualityProperties(): Generator<unknown> {
    yield this.value;
  }
}
