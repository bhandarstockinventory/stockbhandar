/**
 * Sale Domain Entity
 *
 * Aggregates SaleItems and computes sale-level totals.
 * Determines sale status (PAID/CREDIT) based on payment type.
 *
 * Extracted from: PgSaleRepository.createSale() lines 45-48
 *                 (discount, total, status determination)
 */
import { SaleItem } from './SaleItem';
export type PaymentType = 'cash' | 'card' | 'upi' | 'Customer Account';
export type SaleStatus = 'PAID' | 'CREDIT';
export declare class Sale {
    readonly items: SaleItem[];
    readonly discountAmount: number;
    readonly paymentType: PaymentType;
    readonly customerId: number | null;
    constructor(data: {
        items: SaleItem[];
        discountAmount?: number;
        paymentType?: PaymentType;
        customerId?: number | null;
    });
    /** Sum of all line totals (before GST, before discount) */
    get subtotal(): number;
    /** Sum of all line GST amounts */
    get totalGst(): number;
    /** Grand total: subtotal + GST - discount */
    get total(): number;
    /** Total cost of goods sold */
    get totalCost(): number;
    /** Total profit (revenue - cost - discount) */
    get totalProfit(): number;
    /** Total number of items (sum of quantities) */
    get itemCount(): number;
    /** Number of unique products */
    get lineCount(): number;
    /** Sale status based on payment type */
    get status(): SaleStatus;
    /** Whether this sale is on credit */
    get isCredit(): boolean;
    /** Whether customer's due balance should be updated */
    get affectsCustomerDue(): boolean;
}
//# sourceMappingURL=Sale.d.ts.map