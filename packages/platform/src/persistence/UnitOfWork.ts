import { ITransaction, TransactionOptions } from './ITransaction';

export interface IUnitOfWork {
  begin(options?: TransactionOptions): Promise<ITransaction>;
  execute<T>(work: (tx: ITransaction) => Promise<T>, options?: TransactionOptions): Promise<T>;
}

