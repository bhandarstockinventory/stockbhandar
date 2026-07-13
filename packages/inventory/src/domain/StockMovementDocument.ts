import { AggregateRoot, ConflictPolicy } from '@app/platform';
import { StockMovementLine } from './StockMovementLine';
import { DocumentOrigin } from './DocumentOrigin';

export type DocumentStatus = 'DRAFT' | 'POSTED' | 'CANCELLED';

export interface StockMovementDocumentState {
  readonly tenantId: string;
  readonly businessId: string;
  readonly documentNumber: string;
  readonly origin: DocumentOrigin;
  readonly status: DocumentStatus;
  readonly performedBy: string;
  readonly notes: string | null;
  readonly lines: StockMovementLine[];
}

export class StockMovementDocument implements AggregateRoot<StockMovementDocumentState> {
  private _domainEvents: any[] = [];

  constructor(
    public readonly id: string, // UUID
    public version: number,
    public readonly isDeleted: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number,
    private _state: StockMovementDocumentState
  ) {}

  public tenantId() { return this._state.tenantId; }
  public businessId() { return this._state.businessId; }
  public documentNumber() { return this._state.documentNumber; }
  public origin() { return this._state.origin; }
  public status() { return this._state.status; }
  public performedBy() { return this._state.performedBy; }
  public notes() { return this._state.notes; }
  public lines(): ReadonlyArray<StockMovementLine> { return this._state.lines; }

  public static create(
    id: string,
    tenantId: string,
    businessId: string,
    documentNumber: string,
    origin: DocumentOrigin,
    performedBy: string,
    notes: string | null,
    now: number
  ): StockMovementDocument {
    return new StockMovementDocument(id, 1, false, now, now, {
      tenantId,
      businessId,
      documentNumber,
      origin,
      status: 'DRAFT',
      performedBy,
      notes,
      lines: []
    });
  }

  public addLine(line: StockMovementLine): void {
    if (this._state.status !== 'DRAFT') throw new Error('Cannot modify a finalized document.');
    this._state.lines.push(line);
    this.version++;
  }

  public post(now: number): void {
    if (this._state.status !== 'DRAFT') throw new Error('Only draft documents can be posted.');
    this._state = { ...this._state, status: 'POSTED' };
    this.version++;
  }

  public cancel(): void {
    if (this._state.status !== 'DRAFT') throw new Error('Only draft documents can be cancelled.');
    this._state = { ...this._state, status: 'CANCELLED' };
    this.version++;
  }

  getDomainEvents() { return this._domainEvents; }
  clearDomainEvents() { this._domainEvents = []; }
  toSnapshot(): StockMovementDocumentState {
    return {
      ...this._state,
      lines: [...this._state.lines]
    };
  }
  conflictPolicy(): ConflictPolicy { return 'Immutable'; }
}
