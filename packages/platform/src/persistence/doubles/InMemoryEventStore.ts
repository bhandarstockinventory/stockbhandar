import { IEventStore, StoredEvent, StreamOptions } from '../EventStore';
import { ITransaction } from '../ITransaction';

export class InMemoryEventStore implements IEventStore {
  private readonly events = new Map<string, StoredEvent[]>(); // aggregateId -> committed events
  private readonly uncommittedEvents = new Map<string, StoredEvent[]>(); // txId -> uncommitted events
  private readonly aggregateVersions = new Map<string, number>(); // aggregateId -> current version
  private globalSequence = 0;

  public async appendEvents(
    aggregateId: string,
    expectedVersion: number,
    events: StoredEvent[],
    transaction?: ITransaction
  ): Promise<void> {
    const currentVersion = this.aggregateVersions.get(aggregateId) || 0;
    if (currentVersion !== expectedVersion) {
      throw new Error(
        `Concurrency violation: Aggregate ${aggregateId} expected version ${expectedVersion} but was ${currentVersion}`
      );
    }

    // Sequence events and assign sequence numbers
    const sequenced = events.map(evt => {
      this.globalSequence += 1;
      return {
        ...evt,
        serverSequence: this.globalSequence,
      };
    });

    if (transaction && transaction.isActive) {
      const txEvents = this.uncommittedEvents.get(transaction.id) || [];
      txEvents.push(...sequenced);
      this.uncommittedEvents.set(transaction.id, txEvents);
    } else {
      const comm = this.events.get(aggregateId) || [];
      comm.push(...sequenced);
      this.events.set(aggregateId, comm);
      this.aggregateVersions.set(aggregateId, currentVersion + events.length);
    }
  }

  public async getEventsForAggregate(aggregateId: string): Promise<StoredEvent[]> {
    return this.events.get(aggregateId) || [];
  }

  public async getAllEvents(fromServerSequence?: number): Promise<StoredEvent[]> {
    const all = Array.from(this.events.values()).flat();
    all.sort((a, b) => (a.serverSequence || 0) - (b.serverSequence || 0));
    if (fromServerSequence !== undefined) {
      return all.filter(e => (e.serverSequence || 0) > fromServerSequence);
    }
    return all;
  }

  public async *stream(options?: StreamOptions): AsyncIterable<StoredEvent> {
    const all = await this.getAllEvents();
    const from = options?.fromServerSequence || 0;
    const to = options?.toServerSequence || Infinity;
    const batchSize = options?.batchSize || 100;

    const filtered = all.filter(e => {
      const seq = e.serverSequence || 0;
      return seq > from && seq <= to;
    });

    for (let i = 0; i < filtered.length; i += batchSize) {
      const batch = filtered.slice(i, i + batchSize);
      for (const event of batch) {
        yield event;
      }
    }
  }

  // Internal helper to apply transaction commits
  public commitTransaction(txId: string): void {
    const pending = this.uncommittedEvents.get(txId) || [];
    for (const evt of pending) {
      const comm = this.events.get(evt.aggregateId) || [];
      comm.push(evt);
      this.events.set(evt.aggregateId, comm);
      const cur = this.aggregateVersions.get(evt.aggregateId) || 0;
      this.aggregateVersions.set(evt.aggregateId, cur + 1);
    }
    this.uncommittedEvents.delete(txId);
  }

  // Internal helper to apply transaction rollbacks
  public rollbackTransaction(txId: string): void {
    this.uncommittedEvents.delete(txId);
  }
}
