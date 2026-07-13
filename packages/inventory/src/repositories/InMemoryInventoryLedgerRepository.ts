import { IInventoryLedgerRepository } from './IInventoryLedgerRepository';
import { InventoryLedgerEntry } from '../domain/InventoryLedgerEntry';

export class InMemoryInventoryLedgerRepository implements IInventoryLedgerRepository {
  private readonly entries: InventoryLedgerEntry[] = [];

  async save(entry: InventoryLedgerEntry): Promise<void> {
    // Ledger is immutable: check duplicate ID
    const exists = this.entries.some(e => e.id === entry.id);
    if (exists) throw new Error('Ledger entries are read-only facts and cannot be updated.');
    this.entries.push(entry);
  }

  async findLedgerEntries(tenantId: string, productId: string): Promise<InventoryLedgerEntry[]> {
    return this.entries.filter(e => e.tenantId() === tenantId && e.productId() === productId);
  }
}
