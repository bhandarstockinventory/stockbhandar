import mitt from 'mitt';
/**
 * A lightweight event bus to decouple repository writes from React Query invalidation.
 * Repositories emit events here; the UI layer listens and invalidates caches.
 */
export const localEventBus = mitt();
