import { Money } from '@app/shared';

export enum SupplierReferenceType {
  GRN = 'GRN',
  PURCHASE_INVOICE = 'PURCHASE_INVOICE',
  PAYMENT = 'PAYMENT',
  DEBIT_NOTE = 'DEBIT_NOTE',
  CREDIT_NOTE = 'CREDIT_NOTE'
}

export type SupplierAccountingEntryType = 'INVOICE' | 'PAYMENT' | 'DEBIT_NOTE' | 'CREDIT_NOTE';

export interface SupplierAccountingEntryState {
  readonly id: string;
  readonly tenantId: string;
  readonly supplierId: string;
  readonly type: SupplierAccountingEntryType;
  readonly amount: Money;
  readonly referenceType: SupplierReferenceType;
  readonly referenceId: string;
  readonly reason: string;
  readonly occurredAt: number;
}

export class SupplierAccountingEntry {
  constructor(
    public readonly id: string,
    private _state: SupplierAccountingEntryState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public supplierId() { return this._state.supplierId; }
  public type() { return this._state.type; }
  public amount() { return this._state.amount; }
  public referenceType() { return this._state.referenceType; }
  public referenceId() { return this._state.referenceId; }
  public reason() { return this._state.reason; }
  public occurredAt() { return this._state.occurredAt; }

  public toSnapshot(): SupplierAccountingEntryState {
    return { ...this._state };
  }
}
