import { IntegrationEvent } from '../events/IntegrationEvent';
export interface IIntegrationEventMapper {
    canMap(domainEvent: any): boolean;
    map(domainEvent: any): IntegrationEvent;
    supportedVersion(): number;
}
