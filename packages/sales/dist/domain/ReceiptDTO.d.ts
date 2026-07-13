export interface ReceiptDTO {
    businessName: string;
    businessTransactionId: string;
    terminalId: string | null;
    saleDate: string;
    items: Array<{
        productName: string;
        quantity: number;
        unitPrice: number;
        lineTotal: number;
    }>;
    subtotal: number;
    taxTotal: number;
    discountTotal: number;
    grandTotal: number;
    payments: Array<{
        method: string;
        amount: number;
    }>;
    customerName?: string | null;
}
//# sourceMappingURL=ReceiptDTO.d.ts.map