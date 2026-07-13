import { IRepository, Specification } from '@app/platform';
import { PurchaseOrder } from '../domain/PurchaseOrder';

export interface IPurchaseOrderRepository extends IRepository<PurchaseOrder> {
  find(spec: Specification<PurchaseOrder>): Promise<PurchaseOrder[]>;
  findOne(spec: Specification<PurchaseOrder>): Promise<PurchaseOrder | null>;
}
