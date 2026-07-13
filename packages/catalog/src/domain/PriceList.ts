import { AggregateRoot, ConflictPolicy } from '@app/platform';

export interface PriceListState {
  readonly tenantId: string;
  readonly name: string;
  readonly type: 'RETAIL' | 'WHOLESALE' | 'PROMOTION';
  readonly isActive: boolean;
}

export class PriceList implements AggregateRoot<PriceListState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: PriceListState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public name() { return this._state.name; }
  public type() { return this._state.type; }
  public isActive() { return this._state.isActive; }

  public static create(
    id: string,
    tenantId: string,
    name: string,
    type: 'RETAIL' | 'WHOLESALE' | 'PROMOTION',
    now: number
  ): PriceList {
    return new PriceList(id, 1, false, now, now, {
      tenantId,
      name,
      type,
      isActive: true
    });
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
