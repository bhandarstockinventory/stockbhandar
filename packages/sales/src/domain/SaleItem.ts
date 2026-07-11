/**
 * SaleItem Domain Entity
 *
 * Represents a single line in a sale — one product × quantity.
 * Encapsulates price, GST, and discount math at the line level.
 *
 * Extracted from: PgSaleRepository.createSale() lines 31-42
 *                 (price resolution, GST calculation, line total)
 */

export class SaleItem {
  public readonly productId: number;
  public readonly productName: string;
  public readonly quantity: number;
  public readonly unitPrice: number;
  public readonly gstPercent: number;
  public readonly costPrice: number;

  constructor(data: {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    gstPercent: number;
    costPrice?: number;
  }) {
    if (data.quantity <= 0) throw new Error('Quantity must be positive');
    if (data.unitPrice < 0) throw new Error('Unit price cannot be negative');

    this.productId = data.productId;
    this.productName = data.productName;
    this.quantity = data.quantity;
    this.unitPrice = data.unitPrice;
    this.gstPercent = data.gstPercent;
    this.costPrice = data.costPrice ?? 0;
  }

  // ─── Calculations ────────────────────────────────────────────

  /** Subtotal before GST: unitPrice × quantity */
  get lineTotal(): number {
    return this.unitPrice * this.quantity;
  }

  /** GST amount for this line */
  get lineGst(): number {
    return this.lineTotal * (this.gstPercent / 100);
  }

  /** Total including GST */
  get lineTotalWithGst(): number {
    return this.lineTotal + this.lineGst;
  }

  /** Cost for this line: costPrice × quantity */
  get lineCost(): number {
    return this.costPrice * this.quantity;
  }

  /** Profit for this line (before GST) */
  get lineProfit(): number {
    return this.lineTotal - this.lineCost;
  }

  /** Returns a plain object suitable for API response / persistence */
  toJSON() {
    return {
      productId: this.productId,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
      totalPrice: this.lineTotal,
    };
  }
}
