import { ILocalPersistence } from '../contracts/ILocalPersistence';

export type RebuildMode = 'FULL' | 'INCREMENTAL' | 'AGGREGATE' | 'PROJECTION';

export class ProjectionRebuilder {
  public rebuildsTriggered: { name: string; mode: RebuildMode }[] = [];

  constructor(private persistence: ILocalPersistence) {}

  public async rebuild(projectionName: string, mode: RebuildMode): Promise<void> {
    this.rebuildsTriggered.push({ name: projectionName, mode });
  }
}
