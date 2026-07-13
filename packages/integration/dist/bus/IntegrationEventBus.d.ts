import { IntegrationEvent } from '../events/IntegrationEvent';
import { IEventHandler } from '@app/platform';
export declare class IntegrationEventBus {
    private handlers;
    subscribe(eventType: string, handler: IEventHandler<any>): void;
    publish(event: IntegrationEvent): Promise<void>;
}
