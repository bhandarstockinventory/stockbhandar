/**
 * InventoryService — Application Service
 *
 * Orchestrates domain entities and repositories.
 * This is the first Application Service in the platform.
 *
 * Pattern:
 *   Controller → Service → Entity (validates) → Repository (persists)
 *
 * Adheres to: ADR-009 (Layered Architecture)
 */
/**
 * Minimal repository interfaces — only the methods this service needs.
 * These are NOT the full repository interfaces. They allow the service
 * to remain decoupled from the Postgres-specific implementations.
 */
export interface IProductRepoForInventory {
    findById(id: number, businessId: number): Promise<any | null>;
}
export interface IInventoryRepoForService {
    getLocations(businessId: number): Promise<any[]>;
    createMove(data: {
        businessId: number;
        userId: number;
        productId: number;
        qty: number;
        sourceLocationId: number;
        destLocationId: number;
        reference?: string;
    }): Promise<any>;
}
export declare class InventoryService {
    private productRepo;
    private inventoryRepo;
    constructor(productRepo: IProductRepoForInventory, inventoryRepo: IInventoryRepoForService);
    /**
     * Adjust stock by a positive or negative amount.
     * Positive → creates SUPPLIER → INTERNAL move
     * Negative → creates INTERNAL → LOSS move
     *
     * Uses domain entities for validation before persisting.
     */
    adjustStock(businessId: number, userId: number, data: {
        productId: number;
        change: number;
        reason?: string;
    }): Promise<any>;
    /**
     * Create a stock move between two specific locations.
     * Validates using domain entities before persisting.
     */
    createMove(businessId: number, userId: number, data: {
        productId: number;
        qty: number;
        sourceLocationId: number;
        destLocationId: number;
        reference?: string;
    }): Promise<any>;
    private hydrateProduct;
}
//# sourceMappingURL=InventoryService.d.ts.map