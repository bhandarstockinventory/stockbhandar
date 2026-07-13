import { IRepository, Specification } from '@app/platform';
import { SupplierAccountingEntry } from '../domain/SupplierAccountingEntry';

export interface ISupplierAccountingRepository extends IRepository<SupplierAccountingEntry> {
  find(spec: Specification<SupplierAccountingEntry>): Promise<SupplierAccountingEntry[]>;
  findOne(spec: Specification<SupplierAccountingEntry>): Promise<SupplierAccountingEntry | null>;
}
