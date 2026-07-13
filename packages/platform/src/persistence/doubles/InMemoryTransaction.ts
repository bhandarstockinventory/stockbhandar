import { ITransaction } from '../ITransaction';

export class InMemoryTransaction implements ITransaction {
  public readonly id: string;
  private _isActive: boolean = true;
  public committed: boolean = false;
  public rolledBack: boolean = false;
  public disposed: boolean = false;

  constructor() {
    this.id = 'tx-' + Math.random().toString(36).substring(2, 11);
  }

  public get isActive(): boolean {
    return this._isActive;
  }

  public async commit(): Promise<void> {
    if (!this._isActive) {
      throw new Error("Transaction is not active");
    }
    this._isActive = false;
    this.committed = true;
  }

  public async rollback(): Promise<void> {
    if (!this._isActive) {
      throw new Error("Transaction is not active");
    }
    this._isActive = false;
    this.rolledBack = true;
  }

  public async dispose(): Promise<void> {
    this.disposed = true;
    this._isActive = false;
  }
}
