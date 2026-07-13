export class SyncScheduler {
    triggerSync;
    activePolicy = 'Periodic';
    timer = null;
    constructor(triggerSync) {
        this.triggerSync = triggerSync;
    }
    setPolicy(policy) {
        this.activePolicy = policy;
        this.applyPolicy();
    }
    getPolicy() {
        return this.activePolicy;
    }
    applyPolicy() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        if (this.activePolicy === 'Periodic') {
            this.timer = setInterval(() => {
                this.triggerSync();
            }, 30000);
        }
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
}
