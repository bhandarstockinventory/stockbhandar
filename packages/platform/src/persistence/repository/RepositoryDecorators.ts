import { AggregateRoot } from '../index';
import { ITransaction } from '../ITransaction';
import { IRepository } from './IRepository';
import { Specification, SortExpression, PageRequest } from './Specification';

export abstract class RepositoryDecorator<T extends AggregateRoot<any>> implements IRepository<T> {
  constructor(protected readonly decoratee: IRepository<T>) {}

  async save(aggregate: T, expectedVersion?: number, tx?: ITransaction): Promise<void> {
    await this.decoratee.save(aggregate, expectedVersion, tx);
  }
  async findById(id: string): Promise<T | null> {
    return this.decoratee.findById(id);
  }
  async exists(id: string): Promise<boolean> {
    return this.decoratee.exists(id);
  }
  async delete(id: string, tx?: ITransaction): Promise<void> {
    await this.decoratee.delete(id, tx);
  }
  async findMatching(specification: Specification<T>, sort?: SortExpression[], page?: PageRequest): Promise<T[]> {
    return this.decoratee.findMatching(specification, sort, page);
  }
  async *stream(specification: Specification<T>, sort?: SortExpression[]): AsyncIterable<T> {
    for await (const item of this.decoratee.stream(specification, sort)) {
      yield item;
    }
  }
  async count(specification: Specification<T>): Promise<number> {
    return this.decoratee.count(specification);
  }
}
