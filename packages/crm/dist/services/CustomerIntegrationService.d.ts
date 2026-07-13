import { DomainEvent } from '@app/platform';
/**
 * Example of how the CRM domain consumes events from other domains (like POS).
 * This service runs asynchronously in the background.
 */
export declare class CustomerIntegrationService {
    handleEvent(event: DomainEvent): Promise<void>;
}
