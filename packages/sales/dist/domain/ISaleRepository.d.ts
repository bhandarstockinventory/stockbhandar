import { Sale } from './Sale';
export interface ISaleRepository {
    findById(id: string): Promise<Sale | null>;
    save(sale: Sale): Promise<void>;
}
//# sourceMappingURL=ISaleRepository.d.ts.map