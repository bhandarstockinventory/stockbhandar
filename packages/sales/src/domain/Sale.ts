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

export class Sale {
  public readonly items: SaleItem[];
  public readonly discountAmount: number;
  public readonly paymentType: PaymentType;
  public readonly customerId: number | null;

  constructor(data: {
    items: SaleItem[];
    discountAmount?: number;
    paymentType?: PaymentType;
    customerId?: number | null;
  }) {
    if (data.items.length === 0) {
      throw new Error('Sale must have at least one item');
    }

    // Credit sales require a customer
    if (data.paymentType === 'Customer Account' && !data.customerId) {
      throw new Error('Customer is required for credit sales');
    }

    // Discount cannot exceed subtotal
    const subtotal = data.items.reduce((sum, item) => sum + item.lineTotal, 0);
    const discount = data.discountAmount ?? 0;
    if (discount < 0) throw new Error('Discount cannot be negative');
    if (discount > subtotal) throw new Error('Discount cannot exceed subtotal');

    this.items = data.items;
    this.discountAmount = discount;
    this.paymentType = (data.paymentType as PaymentType) || 'cash';
    this.customerId = data.customerId ?? null;
  }

  // ─── Aggregated Calculations ──────────────────────────────────

  /** Sum of all line totals (before GST, before discount) */
  get subtotal(): number {
    return this.items.reduce((sum, item) => sum + item.lineTotal, 0);
  }

  /** Sum of all line GST amounts */
  get totalGst(): number {
    return this.items.reduce((sum, item) => sum + item.lineGst, 0);
  }

  /** Grand total: subtotal + GST - discount */
  get total(): number {
    return this.subtotal + this.totalGst - this.discountAmount;
  }

  /** Total cost of goods sold */
  get totalCost(): number {
    return this.items.reduce((sum, item) => sum + item.lineCost, 0);
  }

  /** Total profit (revenue - cost - discount) */
  get totalProfit(): number {
    return this.subtotal - this.totalCost - this.discountAmount;
  }

  /** Total number of items (sum of quantities) */
  get itemCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  /** Number of unique products */
  get lineCount(): number {
    return this.items.length;
  }

  // ─── Status ──────────────────────────────────────────────────

  /** Sale status based on payment type */
  get status(): SaleStatus {
    return this.paymentType === 'Customer Account' ? 'CREDIT' : 'PAID';
  }

  /** Whether this sale is on credit */
  get isCredit(): boolean {
    return this.status === 'CREDIT';
  }

  /** Whether customer's due balance should be updated */
  get affectsCustomerDue(): boolean {
    return this.isCredit && this.customerId !== null;
  }
}
