import { AggregateRoot, ConflictPolicy, Quantity } from '@app/platform';
import { Money } from '@app/shared';
import {
  PurchaseOrderCreated,
  PurchaseOrderLineAdded,
  PurchaseOrderApproved,
  PurchaseOrderReceiptRecorded,
  PurchaseOrderCancelled
} from '../events/ProcurementEvents';
import { 
  OverReceiveQuantityException, 
  InvalidPurchaseOrderStateException, 
  DuplicateProductLineException 
} from './Exceptions';

export type PurchaseOrderStatus = 'DRAFT' | 'APPROVED' | 'PARTIAL_RECEIPT' | 'COMPLETED' | 'CANCELLED';

export interface PurchaseOrderLineState {
  readonly id: string;
  readonly productId: string;
  readonly orderedQuantity: Quantity;
  readonly receivedQuantity: Quantity;
  readonly cancelledQuantity: Quantity;
  readonly unitCost: Money;
  readonly lineTotal: Money;
}

export class PurchaseOrderLine {
  constructor(
    public readonly id: string,
    private _state: PurchaseOrderLineState
  ) {}

  public productId() { return this._state.productId; }
  public orderedQuantity() { return this._state.orderedQuantity; }
  public receivedQuantity() { return this._state.receivedQuantity; }
  public cancelledQuantity() { return this._state.cancelledQuantity; }
  public unitCost() { return this._state.unitCost; }
  public lineTotal() { return this._state.lineTotal; }

  public remainingQuantity(): Quantity {
    return this._state.orderedQuantity
      .subtract(this._state.receivedQuantity)
      .subtract(this._state.cancelledQuantity);
  }

  public incrementReceipt(qty: Quantity): PurchaseOrderLine {
    const nextRecv = this._state.receivedQuantity.add(qty);
    if (nextRecv.amount > this._state.orderedQuantity.amount) {
      throw new OverReceiveQuantityException(this._state.productId, nextRecv.amount, this._state.orderedQuantity.amount);
    }
    return new PurchaseOrderLine(this.id, {
      ...this._state,
      receivedQuantity: nextRecv
    });
  }

  public cancelRemaining(): PurchaseOrderLine {
    const remaining = this.remainingQuantity();
    return new PurchaseOrderLine(this.id, {
      ...this._state,
      cancelledQuantity: this._state.cancelledQuantity.add(remaining)
    });
  }

  public toSnapshot(): PurchaseOrderLineState {
    return { ...this._state };
  }
}

export interface PurchaseOrderState {
  readonly tenantId: string;
  readonly businessId: string;
  readonly supplierId: string;
  readonly documentNumber: string;
  readonly status: PurchaseOrderStatus;
  readonly expectedDeliveryDate: number | null;
  readonly notes: string | null;
  readonly createdBy: string;
  readonly lines: PurchaseOrderLine[];
}

export class PurchaseOrder implements AggregateRoot<PurchaseOrderState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string,
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: PurchaseOrderState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public supplierId() { return this._state.supplierId; }
  public documentNumber() { return this._state.documentNumber; }
  public status() { return this._state.status; }
  public lines(): ReadonlyArray<PurchaseOrderLine> { return this._state.lines; }

  public static create(
    id: string,
    tenantId: string,
    businessId: string,
    supplierId: string,
    documentNumber: string,
    createdBy: string,
    eventId: string,
    now: number
  ): PurchaseOrder {
    const po = new PurchaseOrder(id, 1, false, now, now, {
      tenantId,
      businessId,
      supplierId,
      documentNumber,
      status: 'DRAFT',
      expectedDeliveryDate: null,
      notes: null,
      createdBy,
      lines: []
    });
    po._domainEvents.push(new PurchaseOrderCreated(id, tenantId, supplierId, documentNumber, eventId));
    return po;
  }

  public addLine(lineId: string, productId: string, orderedQty: Quantity, unitCost: Money, eventId: string): void {
    if (this._state.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, 'Cannot add lines to approved PO.');
    }
    
    // Check if line with same product already exists to merge them correctly
    const existingIndex = this._state.lines.findIndex(l => l.productId() === productId);
    let updatedLines: PurchaseOrderLine[];
    if (existingIndex !== -1) {
      updatedLines = this._state.lines.map((line, idx) => {
        if (idx === existingIndex) {
          const nextQty = line.orderedQuantity().add(orderedQty);
          const lineTotal = line.unitCost().multiply(nextQty.amount);
          return new PurchaseOrderLine(line.id, {
            ...line.toSnapshot(),
            orderedQuantity: nextQty,
            lineTotal
          });
        }
        return line;
      });
    } else {
      const lineTotal = unitCost.multiply(orderedQty.amount);
      const line = new PurchaseOrderLine(lineId, {
        id: lineId,
        productId,
        orderedQuantity: orderedQty,
        unitCost,
        lineTotal,
        receivedQuantity: new Quantity(0, orderedQty.unit, orderedQty.precision),
        cancelledQuantity: new Quantity(0, orderedQty.unit, orderedQty.precision)
      });
      updatedLines = [...this._state.lines, line];
    }

    this._state = {
      ...this._state,
      lines: updatedLines
    };
    this.version++;
    this._domainEvents.push(new PurchaseOrderLineAdded(this.id, lineId, productId, orderedQty.toDecimal(), unitCost.toDecimal(), eventId));
  }

  public approve(eventId: string): void {
    if (this._state.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, 'Only draft orders can be approved.');
    }
    if (this._state.lines.length === 0) {
      throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, 'Cannot approve PO with no lines.');
    }
    this._state = { ...this._state, status: 'APPROVED' };
    this.version++;
    this._domainEvents.push(new PurchaseOrderApproved(this.id, eventId));
  }

  public recordReceipt(items: Array<{ productId: string; quantity: Quantity }>, eventId: string): void {
    if (this._state.status !== 'APPROVED' && this._state.status !== 'PARTIAL_RECEIPT') {
      throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, `Cannot receive goods in state: ${this._state.status}`);
    }

    const updatedLines = this._state.lines.map(line => {
      const match = items.find(i => i.productId === line.productId());
      if (match) {
        return line.incrementReceipt(match.quantity);
      }
      return line;
    });

    const isFullyReceived = updatedLines.every(l => l.remainingQuantity().amount === 0);

    this._state = {
      ...this._state,
      lines: updatedLines,
      status: isFullyReceived ? 'COMPLETED' : 'PARTIAL_RECEIPT'
    };
    this.version++;
    this._domainEvents.push(new PurchaseOrderReceiptRecorded(
      this.id,
      items.map(i => ({ productId: i.productId, quantityDecimal: i.quantity.toDecimal() })),
      eventId
    ));
  }

  public cancel(eventId: string): void {
    if (this._state.status === 'COMPLETED' || this._state.status === 'CANCELLED') {
      throw new InvalidPurchaseOrderStateException(this._state.documentNumber, this._state.status, 'Cannot cancel a finalized PO.');
    }
    const updatedLines = this._state.lines.map(line => line.cancelRemaining());
    this._state = {
      ...this._state,
      lines: updatedLines,
      status: 'CANCELLED'
    };
    this.version++;
    this._domainEvents.push(new PurchaseOrderCancelled(this.id, eventId));
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): PurchaseOrderState {
    return {
      ...this._state,
      lines: this._state.lines.map(l => l.toSnapshot())
    };
  }
  conflictPolicy(): ConflictPolicy { return 'Merge'; }
}
