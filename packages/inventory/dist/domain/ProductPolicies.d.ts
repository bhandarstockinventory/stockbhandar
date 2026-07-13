export declare class ProductPolicies {
    /**
     * Defines whether a product can be archived.
     * e.g., A product cannot be archived if it has active stock > 0.
     */
    static canArchive(currentStock: number): boolean;
    /**
     * Defines whether a product barcode is valid.
     */
    static isValidBarcode(barcode: string, barcodeType: string): boolean;
}
//# sourceMappingURL=ProductPolicies.d.ts.map