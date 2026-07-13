export abstract class Entity<Id> {
  protected constructor(public readonly id: Id) {
    if (id === null || id === undefined) {
      throw new Error("Entity ID cannot be null or undefined");
    }
  }

  public equals(other?: Entity<Id>): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    if (this === other) {
      return true;
    }

    if (Object.getPrototypeOf(this) !== Object.getPrototypeOf(other)) {
      return false;
    }

    return this.id === other.id;
  }
}
