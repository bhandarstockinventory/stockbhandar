import { IInventoryLedgerRepository } from './IInventoryLedgerRepository';
import { InventoryLedgerEntry } from '../domain/InventoryLedgerEntry';
export declare class InMemoryInventoryLedgerRepository implements IInventoryLedgerRepository {
    private readonly entries;
    save(entry: InventoryLedgerEntry): Promise<void>;
    findLedgerEntries(tenantId: string, productId: string): Promise<InventoryLedgerEntry[]>;
}
//# sourceMappingURL=InMemoryInventoryLedgerRepository.d.ts.map