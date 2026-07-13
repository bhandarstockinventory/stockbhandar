import { ISnapshotStore, Snapshot, SnapshotType } from '../ISnapshotStore';

export class InMemorySnapshotStore implements ISnapshotStore {
  private readonly snapshots = new Map<string, Snapshot>();

  private makeKey(type: SnapshotType, id: string): string {
    return `${type}:${id}`;
  }

  public async saveSnapshot(snapshot: Snapshot): Promise<void> {
    const key = this.makeKey(snapshot.type, snapshot.id);
    this.snapshots.set(key, snapshot);
  }

  public async getLatestSnapshot(type: SnapshotType, id: string): Promise<Snapshot | null> {
    const key = this.makeKey(type, id);
    return this.snapshots.get(key) || null;
  }
}
