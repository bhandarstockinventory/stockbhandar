/**
 * InMemoryEventBus
 *
 * Simple typed publish/subscribe event bus.
 * Handlers execute sequentially (await each).
 *
 * This implementation is the "Phase 1" bus.
 * Phase 2 swaps to BullMQEventBus (Redis-backed, persistent, retryable).
 * The interface stays identical — only the constructor changes.
 *
 * Adheres to: ADR-007 (Async Event Processing)
 */
export type EventHandler<T = any> = (payload: T) => Promise<void>;
export interface IEventBus {
    publish<T>(event: string, payload: T): Promise<void>;
    subscribe<T>(event: string, handler: EventHandler<T>): void;
}
export declare class InMemoryEventBus implements IEventBus {
    private handlers;
    subscribe<T>(event: string, handler: EventHandler<T>): void;
    publish<T>(event: string, payload: T): Promise<void>;
}
//# sourceMappingURL=EventBus.d.ts.map