import { IRepository, Specification } from '@app/platform';
import { Supplier } from '../domain/Supplier';

export interface ISupplierRepository extends IRepository<Supplier> {
  find(spec: Specification<Supplier>): Promise<Supplier[]>;
  findOne(spec: Specification<Supplier>): Promise<Supplier | null>;
}
