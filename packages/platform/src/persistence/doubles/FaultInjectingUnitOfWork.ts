import { IUnitOfWork } from '../UnitOfWork';
import { ITransaction, TransactionOptions } from '../ITransaction';
import { InMemoryUnitOfWork } from './InMemoryUnitOfWork';

export type FaultStage =
  | 'beforeBegin'
  | 'beforeCommit'
  | 'afterCommit'
  | 'beforeRollback'
  | 'afterRollback';

export class FaultInjectingUnitOfWork implements IUnitOfWork {
  private readonly activeFaults = new Set<FaultStage>();

  constructor(private readonly decorated: InMemoryUnitOfWork) {}

  public enableFault(stage: FaultStage): void {
    this.activeFaults.add(stage);
  }

  public disableFault(stage: FaultStage): void {
    this.activeFaults.delete(stage);
  }

  public clearFaults(): void {
    this.activeFaults.clear();
  }

  public async begin(options?: TransactionOptions): Promise<ITransaction> {
    if (this.activeFaults.has('beforeBegin')) {
      throw new Error("Fault injected before transaction begin");
    }

    const tx = await this.decorated.begin(options);

    // Intercept hooks
    const originalCommit = tx.commit.bind(tx);
    const originalRollback = tx.rollback.bind(tx);

    tx.commit = async () => {
      if (this.activeFaults.has('beforeCommit')) {
        throw new Error("Fault injected before commit");
      }
      await originalCommit();
      if (this.activeFaults.has('afterCommit')) {
        throw new Error("Fault injected after commit");
      }
    };

    tx.rollback = async () => {
      if (this.activeFaults.has('beforeRollback')) {
        throw new Error("Fault injected before rollback");
      }
      await originalRollback();
      if (this.activeFaults.has('afterRollback')) {
        throw new Error("Fault injected after rollback");
      }
    };

    return tx;
  }

  public async execute<T>(work: (tx: ITransaction) => Promise<T>, options?: TransactionOptions): Promise<T> {
    const tx = await this.begin(options);
    try {
      const result = await work(tx);
      await tx.commit();
      return result;
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }
}
