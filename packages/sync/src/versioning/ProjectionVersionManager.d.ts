import { ILocalPersistence } from '../contracts/ILocalPersistence';
import { ProjectionRebuilder } from '../recovery/ProjectionRebuilder';
export interface ProjectionVersion {
    readonly projectionName: string;
    readonly currentVersion: number;
    readonly builtVersion: number;
    readonly needsRebuild: boolean;
}
export declare class ProjectionVersionManager {
    private persistence;
    private currentVersions;
    constructor(persistence: ILocalPersistence);
    registerExpectedVersion(projectionName: string, version: number): void;
    getVersionInfo(projectionName: string): Promise<ProjectionVersion>;
    recordRebuildComplete(projectionName: string, version: number): Promise<void>;
    checkAndTriggerRebuilds(rebuilder: ProjectionRebuilder): Promise<void>;
}
