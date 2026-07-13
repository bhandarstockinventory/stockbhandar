class MockTransaction {
    async commit() { }
    async rollback() { }
}
export class InMemoryStorageAdapter {
    kv = new Map();
    store = new Map();
    async beginTransaction() {
        return new MockTransaction();
    }
    async save(collection, id, entity) {
        if (!this.store.has(collection.name)) {
            this.store.set(collection.name, new Map());
        }
        this.store.get(collection.name).set(id, entity);
    }
    async delete(collection, id) {
        if (this.store.has(collection.name)) {
            this.store.get(collection.name).delete(id);
        }
    }
    async getById(collection, id) {
        if (!this.store.has(collection.name))
            return null;
        return this.store.get(collection.name).get(id) || null;
    }
    async query(collection, filter) {
        if (!this.store.has(collection.name))
            return [];
        const all = Array.from(this.store.get(collection.name).values());
        if (!filter)
            return all;
        return all.filter((item) => {
            for (const key of Object.keys(filter)) {
                if (item[key] !== filter[key])
                    return false;
            }
            return true;
        });
    }
    async *stream(collection) {
        if (this.store.has(collection.name)) {
            for (const item of this.store.get(collection.name).values()) {
                yield item;
            }
        }
    }
    async get(key) {
        return this.kv.get(key) || null;
    }
    async set(key, value) {
        this.kv.set(key, value);
    }
}
