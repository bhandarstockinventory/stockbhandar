/**
 * @app/sales — Sales Domain Package
 *
 * Exports domain entities, application services, and types.
 *
 * Adheres to: ADR-009 (Layered Architecture)
 */
export { SaleItem } from './domain/SaleItem';
export { Sale } from './domain/Sale';
export type { PaymentType, SaleStatus } from './domain/Sale';
export { POSSession } from './domain/POSSession';
export { CheckoutService } from './services/CheckoutService';
export type { IProductRepoForCheckout, ISaleRepoForCheckout, ISessionRepoForCheckout, IEventBusForCheckout, } from './services/CheckoutService';
//# sourceMappingURL=index.d.ts.map