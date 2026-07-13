export class InventoryPolicies {
  /**
   * Can stock go negative?
   * In retail, sometimes untracked or generic items can have negative stock,
   * but generally for tracked inventory, it shouldn't be allowed.
   */
  static allowNegativeStock(isTracked: boolean): boolean {
    return !isTracked;
  }

  /**
   * Defines whether a stock transfer between locations is allowed.
   */
  static canTransfer(availableQuantity: number, transferQuantity: number, isTracked: boolean): boolean {
    if (transferQuantity <= 0) return false;
    if (isTracked && availableQuantity < transferQuantity) return false;
    return true;
  }
}
