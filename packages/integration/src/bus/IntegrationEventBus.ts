import { IntegrationEvent } from '../events/IntegrationEvent';
import { IEventHandler } from '@app/platform';

export class IntegrationEventBus {
  private handlers = new Map<string, Array<IEventHandler<any>>>();

  public subscribe(eventType: string, handler: IEventHandler<any>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  public async publish(event: IntegrationEvent): Promise<void> {
    const list = this.handlers.get(event.type) || [];
    for (const handler of list) {
      await handler.handle(event, { message: event } as any);
    }
  }
}
