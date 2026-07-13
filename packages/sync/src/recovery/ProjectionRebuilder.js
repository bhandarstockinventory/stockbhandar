export class ProjectionRebuilder {
    persistence;
    rebuildsTriggered = [];
    constructor(persistence) {
        this.persistence = persistence;
    }
    async rebuild(projectionName, mode) {
        this.rebuildsTriggered.push({ name: projectionName, mode });
    }
}
