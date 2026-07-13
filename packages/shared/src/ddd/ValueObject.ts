export abstract class ValueObject {
  public equals(other?: ValueObject): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    if (Object.getPrototypeOf(this) !== Object.getPrototypeOf(other)) {
      return false;
    }

    return this.deepEquals(this, other);
  }

  private deepEquals(obj1: any, obj2: any): boolean {
    if (obj1 === obj2) {
      return true;
    }

    if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
      return false;
    }

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) {
      return false;
    }

    for (const key of keys1) {
      if (!keys2.includes(key)) {
        return false;
      }

      const val1 = obj1[key];
      const val2 = obj2[key];

      if (val1 instanceof ValueObject && val2 instanceof ValueObject) {
        if (!val1.equals(val2)) return false;
      } else {
        if (!this.deepEquals(val1, val2)) {
          return false;
        }
      }
    }

    return true;
  }
}
