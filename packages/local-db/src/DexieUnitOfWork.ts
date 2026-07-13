import { DomainEvent, IEventStore, IOutbox, IUnitOfWork, OutboxMessage, AggregateRoot } from '@app/platform';
import { db, RetailOSDatabase } from './RetailOSDatabase';

export class DexieUnitOfWork implements IUnitOfWork {
  private activeTransaction: any = null;

  constructor(private database: RetailOSDatabase = db) {}

  async start(): Promise<void> {
    // Dexie transactions are scoped. We will simulate a broader transaction wrapper here
    // or rely on Dexie's transaction blocks. For manual start/commit in UoW pattern:
    // Dexie doesn't strictly support start/commit manual bounds easily without nested callbacks.
    // For architecture mock, we track operations to execute in a single batch.
    this.activeTransaction = {
      events: [] as DomainEvent[],
      outbox: [] as OutboxMessage[],
      aggregates: [] as { table: string; data: any }[]
    };
  }

  async commit(): Promise<void> {
    if (!this.activeTransaction) throw new Error("No active transaction");
    
    const { events, outbox, aggregates } = this.activeTransaction;
    
    await this.database.transaction('rw', 
      this.database.table('eventStore'), 
      this.database.table('outbox'), 
      ...aggregates.map(a => this.database.table(a.table)), 
      async () => {
        if (events.length) await this.database.table('eventStore').bulkAdd(events);
        if (outbox.length) await this.database.table('outbox').bulkAdd(outbox);
        
        for (const agg of aggregates) {
          await this.database.table(agg.table).put(agg.data);
        }
      }
    );

    this.activeTransaction = null;
  }

  async rollback(): Promise<void> {
    this.activeTransaction = null;
  }

  getEventStore(): IEventStore {
    return {
      appendEvents: async (events: DomainEvent[]) => {
        if (this.activeTransaction) {
          this.activeTransaction.events.push(...events);
        } else {
          await this.database.table('eventStore').bulkAdd(events);
        }
      },
      getEventsForAggregate: async (aggregateId: string) => {
        return await this.database.table('eventStore').where('metadata.aggregateId').equals(aggregateId).toArray();
      },
      getAllEvents: async (fromServerSequence: number = 0) => {
        return await this.database.table('eventStore').where('metadata.serverSequence').above(fromServerSequence).toArray();
      }
    };
  }

  getOutbox(): IOutbox {
    return {
      appendMessages: async (messages: OutboxMessage[]) => {
        if (this.activeTransaction) {
          this.activeTransaction.outbox.push(...messages);
        } else {
          await this.database.table('outbox').bulkAdd(messages);
        }
      },
      getPendingMessages: async () => {
        return await this.database.table('outbox').where('state').equals('PENDING').toArray();
      },
      markAsSynced: async (messageIds: string[]) => {
        // Implement bulk update
      },
      markAsFailed: async (messageId: string, error: string) => {
        // Implement update
      }
    };
  }

  async saveAggregate<T extends AggregateRoot<any>>(tableName: string, aggregate: T): Promise<void> {
    const data = aggregate.toSnapshot();
    if (this.activeTransaction) {
      this.activeTransaction.aggregates.push({ table: tableName, data });
    } else {
      await this.database.table(tableName).put(data);
    }
  }

  async begin(options?: any): Promise<any> {
    await this.start();
    return {
      id: crypto.randomUUID(),
      state: 'ACTIVE',
      commit: async () => this.commit(),
      rollback: async () => this.rollback()
    };
  }

  async execute<T>(work: (tx: any) => Promise<T>, options?: any): Promise<T> {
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

