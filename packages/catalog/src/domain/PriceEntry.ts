import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Money } from '@app/shared';

export interface PriceEntryState {
  readonly tenantId: string;
  readonly priceListId: string;
  readonly productId: string;
  readonly variantId: string | null;
  readonly price: Money;
  readonly minimumQuantity: number;
  readonly effectiveFrom: number;
  readonly effectiveTo: number | null;
}

export class PriceEntry implements AggregateRoot<PriceEntryState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: PriceEntryState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public priceListId() { return this._state.priceListId; }
  public productId() { return this._state.productId; }
  public variantId() { return this._state.variantId; }
  public price() { return this._state.price; }
  public minimumQuantity() { return this._state.minimumQuantity; }
  public effectiveFrom() { return this._state.effectiveFrom; }
  public effectiveTo() { return this._state.effectiveTo; }

  public static create(
    id: string,
    tenantId: string,
    priceListId: string,
    productId: string,
    variantId: string | null,
    price: Money,
    minimumQuantity: number,
    effectiveFrom: number,
    effectiveTo: number | null,
    now: number
  ): PriceEntry {
    return new PriceEntry(id, 1, false, now, now, {
      tenantId,
      priceListId,
      productId,
      variantId,
      price,
      minimumQuantity,
      effectiveFrom,
      effectiveTo
    });
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): PriceEntryState {
    return { ...this._state };
  }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
