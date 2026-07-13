import { ILocalPersistence } from '../contracts/ILocalPersistence';
export type RebuildMode = 'FULL' | 'INCREMENTAL' | 'AGGREGATE' | 'PROJECTION';
export declare class ProjectionRebuilder {
    private persistence;
    rebuildsTriggered: {
        name: string;
        mode: RebuildMode;
    }[];
    constructor(persistence: ILocalPersistence);
    rebuild(projectionName: string, mode: RebuildMode): Promise<void>;
}
