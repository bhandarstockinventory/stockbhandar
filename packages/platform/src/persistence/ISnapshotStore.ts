export enum SnapshotType {
  Aggregate = 'AGGREGATE',
  Projection = 'PROJECTION',
}

export interface Snapshot {
  readonly type: SnapshotType;
  readonly id: string;
  readonly version: number;
  readonly payload: unknown;
  readonly timestamp: number;
}

export interface ISnapshotStore {
  saveSnapshot(snapshot: Snapshot): Promise<void>;
  getLatestSnapshot(type: SnapshotType, id: string): Promise<Snapshot | null>;
}
