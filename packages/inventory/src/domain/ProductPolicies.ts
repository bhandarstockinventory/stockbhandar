export class ProductPolicies {
  /**
   * Defines whether a product can be archived.
   * e.g., A product cannot be archived if it has active stock > 0.
   */
  static canArchive(currentStock: number): boolean {
    return currentStock === 0;
  }

  /**
   * Defines whether a product barcode is valid.
   */
  static isValidBarcode(barcode: string, barcodeType: string): boolean {
    if (!barcode || barcode.trim() === '') return false;
    
    // In a real system, you'd add EAN13 checksum logic here.
    return true;
  }
}
