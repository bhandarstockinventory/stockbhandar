import { AggregateRoot, ConflictPolicy } from '@app/platform';

export class Brand implements AggregateRoot<{ name: string }> {
  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: { name: string }
  ) {}

  public name() { return this._state.name; }

  public static create(id: string, name: string, now: number): Brand {
    return new Brand(id, 1, false, now, now, { name });
  }

  getDomainEvents() { return []; }
  clearDomainEvents() {}
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
