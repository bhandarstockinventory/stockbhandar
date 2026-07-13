import { AggregateRoot } from '../index';
import { IRepository } from './IRepository';

export class RepositoryRegistry {
  private registries = new Map<string, () => IRepository<any>>();

  public register<T extends AggregateRoot<any>>(
    aggregateType: string,
    factory: () => IRepository<T>
  ): void {
    this.registries.set(aggregateType, factory);
  }

  public resolve<T extends AggregateRoot<any>>(aggregateType: string): IRepository<T> {
    const factory = this.registries.get(aggregateType);
    if (!factory) {
      throw new Error(`No repository registered for aggregate: ${aggregateType}`);
    }
    return factory();
  }

  public clear(): void {
    this.registries.clear();
  }
}
