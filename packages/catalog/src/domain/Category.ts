import { AggregateRoot, ConflictPolicy } from '@app/platform';

export class Category implements AggregateRoot<{ name: string; parentId: string | null }> {
  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: { name: string; parentId: string | null }
  ) {}

  public name() { return this._state.name; }
  public parentId() { return this._state.parentId; }

  public static create(id: string, name: string, parentId: string | null, now: number): Category {
    return new Category(id, 1, false, now, now, { name, parentId });
  }

  getDomainEvents() { return []; }
  clearDomainEvents() {}
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
