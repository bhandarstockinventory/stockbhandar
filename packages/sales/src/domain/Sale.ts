import { AggregateRoot, ConflictPolicy, Money, Quantity } from '@app/platform';
import { PipelineResultItem, PipelineTotals } from '../pipeline/CalculationPipeline';

export type SaleStatus = 'DRAFT' | 'SUSPENDED' | 'COMPLETED' | 'VOIDED' | 'RETURNED';

export interface SalePayment {
  id: string;
  method: string; // e.g. Cash, Card, UPI
  amount: Money;
  timestamp: number;
}

export interface SaleState {
  customerId?: string;
  terminalId: string;
  userId: string;
  status: SaleStatus;
  items: PipelineResultItem[];
  totals: PipelineTotals;
  payments: SalePayment[];
}

export class Sale implements AggregateRoot<SaleState> {
  public version: number = 1;
  public isDeleted: boolean = false;
  public createdAt: number;
  public updatedAt: number;
  private events: any[] = [];

  constructor(
    public id: string,
    public state: SaleState,
    public serverId?: string
  ) {
    this.createdAt = Date.now();
    this.updatedAt = Date.now();
  }

  static draft(id: string, terminalId: string, userId: string): Sale {
    const sale = new Sale(id, {
      terminalId,
      userId,
      status: 'DRAFT',
      items: [],
      totals: {
        subtotal: Money.fromDecimal(0),
        discountTotal: Money.fromDecimal(0),
        taxTotal: Money.fromDecimal(0),
        grandTotal: Money.fromDecimal(0)
      },
      payments: []
    });

    sale.events.push({
      id: crypto.randomUUID(),
      type: 'SaleDraftCreated',
      aggregateId: id,
      aggregateType: 'Sale',
      context: 'Sales',
      payload: { terminalId, userId },
      timestamp: Date.now(),
      version: 1
    });

    return sale;
  }

  updateFromPipeline(items: PipelineResultItem[], totals: PipelineTotals) {
    this.ensureNotImmutable();
    this.state.items = items;
    this.state.totals = totals;
    this.incrementVersion();
    // In Draft mode, this might fire very frequently. Might not want to emit event for every cart edit unless needed.
  }

  addPayment(payment: SalePayment) {
    this.ensureNotImmutable();
    this.state.payments.push(payment);
    this.incrementVersion();
    this.events.push({
      id: crypto.randomUUID(),
      type: 'PaymentAddedToSale',
      aggregateId: this.id,
      aggregateType: 'Sale',
      context: 'Sales',
      payload: { payment },
      timestamp: Date.now(),
      version: this.version
    });
  }

  suspend() {
    this.ensureNotImmutable();
    this.state.status = 'SUSPENDED';
    this.incrementVersion();
    this.events.push({
      id: crypto.randomUUID(),
      type: 'SaleSuspended',
      aggregateId: this.id,
      aggregateType: 'Sale',
      context: 'Sales',
      payload: {},
      timestamp: Date.now(),
      version: this.version
    });
  }

  complete() {
    this.ensureNotImmutable();
    
    const getAmount = (m: any) => m?.toDecimal ? m.toDecimal() : (m?.amount ?? Number(m));
    const totalPaid = this.state.payments.reduce((sum, p) => sum + getAmount(p.amount), 0);
    if (totalPaid < getAmount(this.state.totals.grandTotal)) {
      throw new Error("Cannot complete sale: Not fully paid.");
    }

    this.state.status = 'COMPLETED';
    this.incrementVersion();
    this.events.push({
      id: crypto.randomUUID(),
      type: 'SaleCompleted',
      aggregateId: this.id,
      aggregateType: 'Sale',
      context: 'Sales',
      payload: {
        totals: this.state.totals,
        payments: this.state.payments,
        items: this.state.items
      },
      timestamp: Date.now(),
      version: this.version
    });
  }

  private ensureNotImmutable() {
    if (this.state.status === 'COMPLETED' || this.state.status === 'VOIDED' || this.state.status === 'RETURNED') {
      throw new Error(`Sale is immutable in status: ${this.state.status}`);
    }
  }

  private incrementVersion() {
    this.version++;
    this.updatedAt = Date.now();
  }

  getDomainEvents() { return this.events; }
  clearDomainEvents() { this.events = []; }
  toSnapshot(): SaleState { return { ...this.state }; }
  
  conflictPolicy(): ConflictPolicy {
    return 'Immutable';
  }
}
