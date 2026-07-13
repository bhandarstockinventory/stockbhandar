import { IRepository } from '@app/platform';
import { Tenant } from '../domain/Tenant';
export interface ITenantRepository extends IRepository<Tenant> {
}
