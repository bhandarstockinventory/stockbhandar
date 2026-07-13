import mitt from 'mitt';

export type LocalDomainEvent = {
  type: string; // e.g. 'PRODUCT_CREATED', 'STOCK_ADJUSTED'
  entityType: string;
  entityId: string | number;
  payload?: any;
};

type Events = {
  [key: string]: LocalDomainEvent;
};

/**
 * A lightweight event bus to decouple repository writes from React Query invalidation.
 * Repositories emit events here; the UI layer listens and invalidates caches.
 */
export const localEventBus = mitt<Events>();
