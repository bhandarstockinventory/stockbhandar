import { IRepository } from '@app/platform';
import { Plan } from '../domain/Plan';
export interface IPlanRepository extends IRepository<Plan> {
    findDefaultPlan(): Promise<Plan | null>;
}
