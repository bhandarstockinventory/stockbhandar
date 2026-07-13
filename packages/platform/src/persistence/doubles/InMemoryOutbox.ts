import { IOutbox, OutboxMessage, OutboxOptions } from '../Outbox';
import { ITransaction } from '../ITransaction';

export class InMemoryOutbox implements IOutbox {
  private messages: OutboxMessage[] = [];
  private readonly uncommittedMessages = new Map<string, OutboxMessage[]>(); // txId -> uncommitted messages

  public async appendMessages(messages: OutboxMessage[], transaction?: ITransaction): Promise<void> {
    if (transaction && transaction.isActive) {
      const txMsgs = this.uncommittedMessages.get(transaction.id) || [];
      txMsgs.push(...messages);
      this.uncommittedMessages.set(transaction.id, txMsgs);
    } else {
      this.messages.push(...messages);
    }
  }

  public async getPendingMessages(options?: OutboxOptions): Promise<OutboxMessage[]> {
    const limit = options?.batchSize || 100;
    const maxRetries = options?.maxRetries || 5;

    return this.messages
      .filter(m => (m.state === 'PENDING' || m.state === 'FAILED') && m.retryCount < maxRetries)
      .slice(0, limit);
  }

  public async markAsProcessed(messageIds: string[], transaction?: ITransaction): Promise<void> {
    const applyUpdate = () => {
      this.messages = this.messages.map(m => {
        if (messageIds.includes(m.id)) {
          return { ...m, state: 'PROCESSED' as const };
        }
        return m;
      });
    };

    if (transaction && transaction.isActive) {
      applyUpdate();
    } else {
      applyUpdate();
    }
  }

  public async markAsFailed(messageId: string, error: string, transaction?: ITransaction): Promise<void> {
    const applyUpdate = () => {
      this.messages = this.messages.map(m => {
        if (m.id === messageId) {
          return { ...m, state: 'FAILED' as const, retryCount: m.retryCount + 1 };
        }
        return m;
      });
    };

    if (transaction && transaction.isActive) {
      applyUpdate();
    } else {
      applyUpdate();
    }
  }

  // Internal helper to apply transaction commits
  public commitTransaction(txId: string): void {
    const pending = this.uncommittedMessages.get(txId) || [];
    this.messages.push(...pending);
    this.uncommittedMessages.delete(txId);
  }

  // Internal helper to apply transaction rollbacks
  public rollbackTransaction(txId: string): void {
    this.uncommittedMessages.delete(txId);
  }
}
