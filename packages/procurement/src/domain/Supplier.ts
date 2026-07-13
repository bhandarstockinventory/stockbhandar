import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { Money } from '@app/shared';
import { 
  SupplierCreated,
  SupplierLiabilityRecorded, 
  SupplierPaymentRecorded 
} from '../events/ProcurementEvents';
import { NegativeSupplierBalanceException } from './Exceptions';

export interface SupplierState {
  readonly tenantId: string;
  readonly businessId: string;
  readonly name: string;
  readonly contactName: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly isActive: boolean;
  readonly cachedPayableBalance: Money; // Cached projection of the ledger
}

export class Supplier implements AggregateRoot<SupplierState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: SupplierState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public name() { return this._state.name; }
  public contactName() { return this._state.contactName; }
  public phone() { return this._state.phone; }
  public email() { return this._state.email; }
  public isActive() { return this._state.isActive; }
  public cachedPayableBalance() { return this._state.cachedPayableBalance; }

  public static create(
    id: string,
    tenantId: string,
    businessId: string,
    name: string,
    contactName: string | null,
    phone: string | null,
    email: string | null,
    eventId: string,
    now: number
  ): Supplier {
    const supplier = new Supplier(id, 1, false, now, now, {
      tenantId,
      businessId,
      name,
      contactName,
      phone,
      email,
      isActive: true,
      cachedPayableBalance: Money.fromMinorUnits(0, 'INR')
    });
    supplier._domainEvents.push(new SupplierCreated(id, tenantId, name, eventId));
    return supplier;
  }

  public recordLiability(
    referenceId: string,
    amount: Money,
    eventId: string,
    now: number
  ): void {
    if (amount.amount <= 0) throw new Error('Liability amount must be positive.');
    
    this._state = {
      ...this._state,
      cachedPayableBalance: this._state.cachedPayableBalance.add(amount)
    };
    this.version++;
    
    this._domainEvents.push(new SupplierLiabilityRecorded(this.id, amount.toDecimal(), referenceId, eventId));
  }

  public recordPayment(
    referenceId: string,
    amount: Money,
    eventId: string,
    now: number
  ): void {
    if (amount.amount <= 0) throw new Error('Payment amount must be positive.');

    const nextBalance = this._state.cachedPayableBalance.subtract(amount);
    if (nextBalance.amount < 0) {
      throw new NegativeSupplierBalanceException(this.id, nextBalance.toDecimal());
    }

    this._state = {
      ...this._state,
      cachedPayableBalance: nextBalance
    };
    this.version++;

    this._domainEvents.push(new SupplierPaymentRecorded(this.id, amount.toDecimal(), referenceId, eventId));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): SupplierState { return { ...this._state }; }
  conflictPolicy(): ConflictPolicy { return 'Merge'; }
}
