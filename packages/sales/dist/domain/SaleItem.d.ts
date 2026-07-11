/**
 * SaleItem Domain Entity
 *
 * Represents a single line in a sale — one product × quantity.
 * Encapsulates price, GST, and discount math at the line level.
 *
 * Extracted from: PgSaleRepository.createSale() lines 31-42
 *                 (price resolution, GST calculation, line total)
 */
export declare class SaleItem {
    readonly productId: number;
    readonly productName: string;
    readonly quantity: number;
    readonly unitPrice: number;
    readonly gstPercent: number;
    readonly costPrice: number;
    constructor(data: {
        productId: number;
        productName: string;
        quantity: number;
        unitPrice: number;
        gstPercent: number;
        costPrice?: number;
    });
    /** Subtotal before GST: unitPrice × quantity */
    get lineTotal(): number;
    /** GST amount for this line */
    get lineGst(): number;
    /** Total including GST */
    get lineTotalWithGst(): number;
    /** Cost for this line: costPrice × quantity */
    get lineCost(): number;
    /** Profit for this line (before GST) */
    get lineProfit(): number;
    /** Returns a plain object suitable for API response / persistence */
    toJSON(): {
        productId: number;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
    };
}
//# sourceMappingURL=SaleItem.d.ts.map