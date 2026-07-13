import { IRepository } from '@app/platform';
import { Business } from '../domain/Business';
export interface IBusinessRepository extends IRepository<Business> {
    findByTenantId(tenantId: string): Promise<Business[]>;
}
