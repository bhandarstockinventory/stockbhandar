import { AggregateRoot, ConflictPolicy, Money } from '@app/platform';
import { PipelineResultItem, PipelineTotals } from '../pipeline/CalculationPipeline';
export type SaleStatus = 'DRAFT' | 'SUSPENDED' | 'COMPLETED' | 'VOIDED' | 'RETURNED';
export interface SalePayment {
    id: string;
    method: string;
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
export declare class Sale implements AggregateRoot<SaleState> {
    id: string;
    state: SaleState;
    serverId?: string | undefined;
    version: number;
    isDeleted: boolean;
    createdAt: number;
    updatedAt: number;
    private events;
    constructor(id: string, state: SaleState, serverId?: string | undefined);
    static draft(id: string, terminalId: string, userId: string): Sale;
    updateFromPipeline(items: PipelineResultItem[], totals: PipelineTotals): void;
    addPayment(payment: SalePayment): void;
    suspend(): void;
    complete(): void;
    private ensureNotImmutable;
    private incrementVersion;
    getDomainEvents(): any[];
    clearDomainEvents(): void;
    toSnapshot(): SaleState;
    conflictPolicy(): ConflictPolicy;
}
//# sourceMappingURL=Sale.d.ts.map