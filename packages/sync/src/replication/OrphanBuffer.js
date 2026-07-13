export class OrphanBuffer {
    bufferMap = new Map();
    buffer(event) {
        this.bufferMap.set(event.sequence, event);
    }
    release(expectedSequence) {
        const released = [];
        let current = expectedSequence;
        while (this.bufferMap.has(current)) {
            const event = this.bufferMap.get(current);
            released.push(event);
            this.bufferMap.delete(current);
            current++;
        }
        return released;
    }
    getBufferSize() {
        return this.bufferMap.size;
    }
    clear() {
        this.bufferMap.clear();
    }
}
