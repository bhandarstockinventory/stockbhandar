import { DomainEvent } from '@app/platform';
import { commandBus } from '@app/platform';

/**
 * Example of how the CRM domain consumes events from other domains (like POS).
 * This service runs asynchronously in the background.
 */
export class CustomerIntegrationService {
  
  async handleEvent(event: DomainEvent): Promise<void> {
    // 1. Listen for Sales completion
    if (event.type === 'SaleCompleted') {
      const { customerId, totalAmount, saleId } = event.payload as any;
      if (!customerId) return;

      // 2. Award Loyalty Points
      const points = Math.floor(totalAmount / 100); // 1 point per 100 spent
      await commandBus.execute({
        type: 'AwardLoyaltyPoints',
        payload: { customerId, points, reason: 'Purchase', referenceId: saleId }
      });
      
      // 3. Add a Timeline Note automatically
      await commandBus.execute({
        type: 'AddCustomerNote',
        payload: { 
          customerId, 
          content: `Completed purchase of ${totalAmount} (Ref: ${saleId})` 
        }
      });
    }

    if (event.type === 'SaleRefunded') {
      // Stub: Deduct loyalty points, update lifetime value etc.
    }
  }
}
