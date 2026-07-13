// Composition of all Bounded Context Schemas for Retail OS V2
export * from './platform/tenants';
export * from './platform/users';
export * from './platform/permissions';
export * from './platform/subscriptions';
export * from './platform/settings';

export * from './catalog/categories';
export * from './catalog/brands';
export * from './catalog/units';
export * from './catalog/products';

export * from './inventory/warehouses';
export * from './inventory/stock_movements';
export * from './inventory/stock_levels';
export * from './inventory/transfers';

export * from './crm/customers';
export * from './crm/loyalty';

export * from './sales/cash_sessions';
export * from './sales/sales';
export * from './sales/sale_items';
export * from './sales/payments';

export * from './procurement/suppliers';
export * from './procurement/purchase_orders';
export * from './procurement/grns';

export * from './accounting/expenses';
export * from './accounting/journals';
export * from './accounting/ledgers';
export * from './accounting/gst';

export * from './sync/events';
export * from './sync/outbox';
export * from './sync/snapshots';
