import { AggregateRoot, ConflictPolicy } from '@app/platform';

export interface UnitState {
  readonly name: string;
  readonly code: string;
  readonly baseUnitId: string | null;
  readonly conversionRatio: number;
  readonly fractionalPrecision: number;
}

export class Unit implements AggregateRoot<UnitState> {
  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: UnitState
  ) {}

  public name() { return this._state.name; }
  public code() { return this._state.code; }
  public baseUnitId() { return this._state.baseUnitId; }
  public conversionRatio() { return this._state.conversionRatio; }
  public fractionalPrecision() { return this._state.fractionalPrecision; }

  public static create(
    id: string,
    name: string,
    code: string,
    baseUnitId: string | null,
    conversionRatio: number,
    fractionalPrecision: number,
    now: number
  ): Unit {
    return new Unit(id, 1, false, now, now, {
      name,
      code,
      baseUnitId,
      conversionRatio,
      fractionalPrecision
    });
  }

  getDomainEvents() { return []; }
  clearDomainEvents() {}
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
