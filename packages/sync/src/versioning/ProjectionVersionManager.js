export class ProjectionVersionManager {
    persistence;
    currentVersions = new Map();
    constructor(persistence) {
        this.persistence = persistence;
    }
    registerExpectedVersion(projectionName, version) {
        this.currentVersions.set(projectionName, version);
    }
    async getVersionInfo(projectionName) {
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
    async recordRebuildComplete(projectionName, version) {
        const key = `sync.projection_version.${projectionName}`;
        await this.persistence.set(key, version.toString());
    }
    async checkAndTriggerRebuilds(rebuilder) {
        for (const name of this.currentVersions.keys()) {
            const info = await this.getVersionInfo(name);
            if (info.needsRebuild) {
                await rebuilder.rebuild(name, 'FULL');
                await this.recordRebuildComplete(name, info.currentVersion);
            }
        }
    }
}
