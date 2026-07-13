import { ITransaction } from '../ITransaction';
import { Specification, SortExpression, PageRequest } from './Specification';

export interface IProjectionRepository<T> {
  save(projection: T, tx?: ITransaction): Promise<void>;
  findById(id: string): Promise<T | null>;
  delete(id: string, tx?: ITransaction): Promise<void>;
  
  findMatching(specification: Specification<any>, sort?: SortExpression[], page?: PageRequest): Promise<T[]>;
  count(specification: Specification<any>): Promise<number>;
}
