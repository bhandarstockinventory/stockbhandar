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

export class InMemoryEventBus implements IEventBus {
  private handlers = new Map<string, EventHandler[]>();

  subscribe<T>(event: string, handler: EventHandler<T>): void {
    const existing = this.handlers.get(event) || [];
    existing.push(handler as EventHandler);
    this.handlers.set(event, existing);
  }

  async publish<T>(event: string, payload: T): Promise<void> {
    const handlers = this.handlers.get(event) || [];
    for (const handler of handlers) {
      try {
        await handler(payload);
      } catch (err) {
        // Log but don't throw — event handlers should not crash the publisher
        console.error(`[EventBus] Handler failed for "${event}":`, err);
      }
    }
  }
}
