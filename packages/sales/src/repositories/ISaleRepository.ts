import { IRepository } from '@app/platform';
import { Sale } from '../domain/Sale';

export interface ISaleRepository extends IRepository<Sale> {
  // Find operations specific to sales can go here
  findByTerminal(terminalId: string): Promise<Sale[]>;
}
