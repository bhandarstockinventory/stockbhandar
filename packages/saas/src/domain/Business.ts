import { AggregateRoot, ConflictPolicy } from '@app/platform';

export interface BusinessState {
  readonly tenantId: string;
  readonly legalName: string;
  readonly displayName: string;
  readonly gstin: string | null;
  readonly address: string | null;
  readonly timezone: string;
  readonly currency: string;
}

export class Business implements AggregateRoot<BusinessState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: BusinessState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public legalName() { return this._state.legalName; }
  public displayName() { return this._state.displayName; }
  public gstin() { return this._state.gstin; }
  public address() { return this._state.address; }
  public timezone() { return this._state.timezone; }
  public currency() { return this._state.currency; }

  public static create(
    id: string,
    tenantId: string,
    legalName: string,
    displayName: string,
    gstin: string | null,
    address: string | null,
    timezone: string,
    currency: string,
    createdAt: number
  ): Business {
    return new Business(id, 1, false, createdAt, createdAt, {
      tenantId,
      legalName,
      displayName,
      gstin,
      address,
      timezone,
      currency
    });
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot() { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'ServerWins'; }
}
