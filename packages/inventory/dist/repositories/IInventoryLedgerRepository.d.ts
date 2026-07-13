import { InventoryLedgerEntry } from '../domain/InventoryLedgerEntry';
export interface IInventoryLedgerRepository {
    save(entry: InventoryLedgerEntry): Promise<void>;
    findLedgerEntries(tenantId: string, productId: string): Promise<InventoryLedgerEntry[]>;
}
//# sourceMappingURL=IInventoryLedgerRepository.d.ts.map