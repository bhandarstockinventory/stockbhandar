import { AggregateRoot, ConflictPolicy } from '@app/platform';

export class TaxCategory implements AggregateRoot<{ name: string; rate: number }> {
  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: { name: string; rate: number }
  ) {}

  public name() { return this._state.name; }
  public rate() { return this._state.rate; }

  public static create(id: string, name: string, rate: number, now: number): TaxCategory {
    return new TaxCategory(id, 1, false, now, now, { name, rate });
  }

  getDomainEvents() { return []; }
  clearDomainEvents() {}
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
