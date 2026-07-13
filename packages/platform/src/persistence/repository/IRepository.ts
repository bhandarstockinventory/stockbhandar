import { AggregateRoot } from '../index';
import { ITransaction } from '../ITransaction';
import { Specification, SortExpression, PageRequest } from './Specification';

export interface IRepository<T extends AggregateRoot<any>> {
  save(aggregate: T, expectedVersion?: number, tx?: ITransaction): Promise<void>;
  findById(id: string): Promise<T | null>;
  exists(id: string): Promise<boolean>;
  delete(id: string, tx?: ITransaction): Promise<void>;
  
  findMatching(specification: Specification<T>, sort?: SortExpression[], page?: PageRequest): Promise<T[]>;
  stream(specification: Specification<T>, sort?: SortExpression[]): AsyncIterable<T>;
  count(specification: Specification<T>): Promise<number>;
}
