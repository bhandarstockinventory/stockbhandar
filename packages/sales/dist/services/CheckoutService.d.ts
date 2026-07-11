/**
 * CheckoutService — Application Service
 *
 * Orchestrates the checkout flow:
 *   1. Validate session
 *   2. Load products, validate stock
 *   3. Build SaleItem entities (price/GST math)
 *   4. Build Sale entity (totals/status)
 *   5. Persist via repository
 *   6. Publish SaleCompleted event (stock deduction + CRM handled by handlers)
 *
 * Adheres to: ADR-009 (Layered Architecture), ADR-007 (Event-Driven)
 */
export interface IProductRepoForCheckout {
    findById(id: number, businessId: number): Promise<any | null>;
}
export interface ISaleRepoForCheckout {
    createSale(data: {
        businessId: number;
        userId: number;
        sessionId: number;
        customerId?: number | null;
        items: {
            productId: number;
            quantity: number;
            unitPrice?: number;
        }[];
        discountAmount?: number;
        paymentType?: string;
    }): Promise<any>;
}
export interface ISessionRepoForCheckout {
    getActiveSession(businessId: number, userId: number): Promise<any | null>;
}
export interface IEventBusForCheckout {
    publish<T>(event: string, payload: T): Promise<void>;
}
export declare class CheckoutService {
    private productRepo;
    private saleRepo;
    private sessionRepo;
    private eventBus;
    constructor(productRepo: IProductRepoForCheckout, saleRepo: ISaleRepoForCheckout, sessionRepo: ISessionRepoForCheckout, eventBus: IEventBusForCheckout);
    /**
     * Execute a checkout.
     *
     * @throws Error if no active session, product not found, insufficient stock,
     *         empty items, or credit sale without customer.
     */
    checkout(businessId: number, userId: number, data: {
        items: {
            productId: number;
            quantity: number;
            unitPrice?: number;
        }[];
        discountAmount?: number;
        paymentType?: string;
        customerId?: number | null;
    }): Promise<any>;
    private hydrateProduct;
}
//# sourceMappingURL=CheckoutService.d.ts.map