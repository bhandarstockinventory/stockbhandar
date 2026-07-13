export declare class InventoryPolicies {
    /**
     * Can stock go negative?
     * In retail, sometimes untracked or generic items can have negative stock,
     * but generally for tracked inventory, it shouldn't be allowed.
     */
    static allowNegativeStock(isTracked: boolean): boolean;
    /**
     * Defines whether a stock transfer between locations is allowed.
     */
    static canTransfer(availableQuantity: number, transferQuantity: number, isTracked: boolean): boolean;
}
//# sourceMappingURL=InventoryPolicies.d.ts.map