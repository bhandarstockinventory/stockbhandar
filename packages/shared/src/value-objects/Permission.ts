import { ValueObject } from '../ddd/ValueObject';

export class Permission extends ValueObject {
  constructor(public readonly value: string) {
    super();
    if (!/^[a-z0-9_-]+:[a-z0-9_*-]+$/.test(value)) {
      throw new Error(`Invalid Permission format: ${value}`);
    }
  }

  protected *getEqualityProperties(): Generator<unknown> {
    yield this.value;
  }
}
