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
export declare class StockMovementDocument implements AggregateRoot<StockMovementDocumentState> {
    readonly id: string;
    version: number;
    readonly isDeleted: boolean;
    readonly createdAt: number;
    readonly updatedAt: number;
    private _state;
    private _domainEvents;
    constructor(id: string, // UUID
    version: number, isDeleted: boolean, createdAt: number, updatedAt: number, _state: StockMovementDocumentState);
    tenantId(): string;
    businessId(): string;
    documentNumber(): string;
    origin(): DocumentOrigin;
    status(): DocumentStatus;
    performedBy(): string;
    notes(): string | null;
    lines(): ReadonlyArray<StockMovementLine>;
    static create(id: string, tenantId: string, businessId: string, documentNumber: string, origin: DocumentOrigin, performedBy: string, notes: string | null, now: number): StockMovementDocument;
    addLine(line: StockMovementLine): void;
    post(now: number): void;
    cancel(): void;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): StockMovementDocumentState;
    conflictPolicy(): ConflictPolicy;
}
//# sourceMappingURL=StockMovementDocument.d.ts.map