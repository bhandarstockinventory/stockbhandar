/**
 * CRMOnSaleCompleted Handler
 *
 * Reacts to SaleCompletedEvent by updating customer total_due for credit sales.
 * This logic was previously in PgSaleRepository.createSale() lines 57-62.
 */

import { SaleCompletedEvent } from '../events/SaleCompletedEvent';

export interface ICustomerRepoForHandler {
  updateDue(customerId: number, businessId: number, amount: number): Promise<void>;
}

export function createCRMOnSaleCompleted(customerRepo: ICustomerRepoForHandler) {
  return async (event: SaleCompletedEvent): Promise<void> => {
    if (event.isCredit && event.customerId) {
      await customerRepo.updateDue(event.customerId, event.businessId, event.total);
    }
  };
}
