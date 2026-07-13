import { IRepository } from '@app/platform';
import { Sale } from '../domain/Sale';
export interface ISaleRepository extends IRepository<Sale> {
    findByTerminal(terminalId: string): Promise<Sale[]>;
}
//# sourceMappingURL=ISaleRepository.d.ts.map