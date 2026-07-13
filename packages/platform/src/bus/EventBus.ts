import { DomainEvent } from '@app/shared';
import { IEventHandler, EventHandler } from './HandlerInterfaces';
import { PipelineContext } from './PipelineContext';
import { CancellationToken } from './CancellationToken';
import { AggregateException } from './AggregateException';

type EventConstructor<E extends DomainEvent> = new (...args: any[]) => E;
type EventKey = EventConstructor<any> | string;

export class EventBus {
  private readonly handlers = new Map<
    EventKey,
    (IEventHandler<any> | EventHandler<any>)[]
  >();

  public subscribe<E extends DomainEvent>(
    eventKey: EventConstructor<E> | string,
    handler: IEventHandler<E> | EventHandler<E>
  ): void {
    if (!eventKey) {
      throw new Error("Event key cannot be null or undefined");
    }
    if (!handler) {
      throw new Error("Event handler instance cannot be null or undefined");
    }
    const list = this.handlers.get(eventKey) || [];
    list.push(handler);
    this.handlers.set(eventKey, list);
  }

  public async publish<E extends DomainEvent>(
    event: E,
    contextOverride?: Partial<Omit<PipelineContext<E>, 'message'>>
  ): Promise<void> {
    if (!event) {
      throw new Error("Event message cannot be null or undefined");
    }
    const eventCls = Object.getPrototypeOf(event).constructor;
    const classHandlers = this.handlers.get(eventCls) || [];
    const stringHandlers = typeof event.type === 'string' ? (this.handlers.get(event.type) || []) : [];
    const handlersList = [...classHandlers, ...stringHandlers];

    if (handlersList.length === 0) {
      return; // Zero handlers is valid
    }

    // Build context
    const context: PipelineContext<E> = {
      message: event,
      requestId: contextOverride?.requestId || 'req-' + Math.random().toString(36).substring(2, 11),
      correlationId:
        contextOverride?.correlationId ||
        event.id ||
        'corr-' + Math.random().toString(36).substring(2, 11),
      causationId:
        contextOverride?.causationId ||
        event.id ||
        'cause-' + Math.random().toString(36).substring(2, 11),
      tenantId: contextOverride?.tenantId,
      userId: contextOverride?.userId,
      timestamp: event.timestamp || new Date(),
      cancellationToken: contextOverride?.cancellationToken || new CancellationToken(),
      metadata: contextOverride?.metadata || {},
    };

    // Execute concurrently using Promise.allSettled
    const results = await Promise.allSettled(
      handlersList.map(async handler => {
        if (typeof handler === 'function') {
          await handler(event);
        } else if (typeof (handler as any).handle === 'function') {
          await (handler as any).handle(event, context);
        } else if (typeof (handler as any).execute === 'function') {
          await (handler as any).execute(event);
        } else {
          throw new Error("Handler does not implement handle, execute, or behave as a function.");
        }
      })
    );

    // Collect errors
    const errors: Error[] = [];
    const failedHandlers: string[] = [];

    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        const handler = handlersList[idx];
        const handlerName = Object.getPrototypeOf(handler).constructor.name || `Handler_${idx}`;
        failedHandlers.push(handlerName);
        errors.push(res.reason instanceof Error ? res.reason : new Error(String(res.reason)));
      }
    });

    if (errors.length > 0) {
      throw new AggregateException(errors, failedHandlers, event, event.timestamp);
    }
  }
}
