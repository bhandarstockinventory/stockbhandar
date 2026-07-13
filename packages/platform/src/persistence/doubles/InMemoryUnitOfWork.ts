import { IUnitOfWork } from '../UnitOfWork';
import { ITransaction, TransactionOptions } from '../ITransaction';
import { InMemoryTransaction } from './InMemoryTransaction';
import { InMemoryEventStore } from './InMemoryEventStore';
import { InMemoryOutbox } from './InMemoryOutbox';

export class InMemoryUnitOfWork implements IUnitOfWork {
  private activeTransaction: InMemoryTransaction | null = null;
  private depth = 0;

  constructor(
    private eventStore: InMemoryEventStore,
    private outbox: InMemoryOutbox
  ) {}

  public async begin(options?: TransactionOptions): Promise<ITransaction> {
    if (this.activeTransaction && this.activeTransaction.isActive) {
      this.depth++;
      return this.activeTransaction;
    }

    const tx = new InMemoryTransaction();
    this.activeTransaction = tx;
    this.depth = 1;

    // Intercept commit/rollback to propagate to stores
    const originalCommit = tx.commit.bind(tx);
    const originalRollback = tx.rollback.bind(tx);

    tx.commit = async () => {
      this.depth--;
      if (this.depth === 0) {
        await originalCommit();
        this.eventStore.commitTransaction(tx.id);
        this.outbox.commitTransaction(tx.id);
        this.activeTransaction = null;
      }
    };

    tx.rollback = async () => {
      this.depth = 0;
      await originalRollback();
      this.eventStore.rollbackTransaction(tx.id);
      this.outbox.rollbackTransaction(tx.id);
      this.activeTransaction = null;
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

