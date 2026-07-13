import { ILocalPersistence } from '../contracts/ILocalPersistence';
import { ProjectionRebuilder } from '../recovery/ProjectionRebuilder';

export interface ProjectionVersion {
  readonly projectionName: string;
  readonly currentVersion: number; // The code's expected version
  readonly builtVersion: number;   // The built DB's version
  readonly needsRebuild: boolean;
}

export class ProjectionVersionManager {
  private currentVersions = new Map<string, number>();

  constructor(private persistence: ILocalPersistence) {}

  public registerExpectedVersion(projectionName: string, version: number): void {
    this.currentVersions.set(projectionName, version);
  }

  public async getVersionInfo(projectionName: string): Promise<ProjectionVersion> {
    const expected = this.currentVersions.get(projectionName) || 1;
    const key = `sync.projection_version.${projectionName}`;
    const raw = await this.persistence.get(key);
    const built = raw ? parseInt(raw, 10) : 0;

    return {
      projectionName,
      currentVersion: expected,
      builtVersion: built,
      needsRebuild: built < expected
    };
  }

  public async recordRebuildComplete(projectionName: string, version: number): Promise<void> {
    const key = `sync.projection_version.${projectionName}`;
    await this.persistence.set(key, version.toString());
  }

  public async checkAndTriggerRebuilds(rebuilder: ProjectionRebuilder): Promise<void> {
    for (const name of this.currentVersions.keys()) {
      const info = await this.getVersionInfo(name);
      if (info.needsRebuild) {
        await rebuilder.rebuild(name, 'FULL');
        await this.recordRebuildComplete(name, info.currentVersion);
      }
    }
  }
}
