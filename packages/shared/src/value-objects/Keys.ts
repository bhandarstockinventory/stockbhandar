import { ValueObject } from '../ddd/ValueObject';

export class FeatureKey extends ValueObject {
  constructor(public readonly value: string) {
    super();
    if (!/^[a-z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid FeatureKey format: ${value}`);
    }
  }

  protected *getEqualityProperties(): Generator<unknown> {
    yield this.value;
  }
}

export class SettingKey extends ValueObject {
  constructor(public readonly value: string) {
    super();
    if (!/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(value)) {
      throw new Error(`Invalid SettingKey format: ${value}`);
    }
  }

  protected *getEqualityProperties(): Generator<unknown> {
    yield this.value;
  }
}

export class SequenceKey extends ValueObject {
  constructor(public readonly value: string) {
    super();
    if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid SequenceKey format: ${value}`);
    }
  }

  protected *getEqualityProperties(): Generator<unknown> {
    yield this.value;
  }
}
