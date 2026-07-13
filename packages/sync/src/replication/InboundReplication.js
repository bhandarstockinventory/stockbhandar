import { OrphanBuffer } from './OrphanBuffer';
export class InboundReplication {
    persistence;
    transport;
    watermarkManager;
    conflictResolver;
    metrics;
    orphanBuffer = new OrphanBuffer();
    constructor(persistence, transport, watermarkManager, conflictResolver, metrics) {
        this.persistence = persistence;
        this.transport = transport;
        this.watermarkManager = watermarkManager;
        this.conflictResolver = conflictResolver;
        this.metrics = metrics;
    }
    async replicate(deviceId, tenantId) {
        const watermark = await this.watermarkManager.getPullWatermark(deviceId, tenantId);
        let count = 0;
        const envelope = await this.transport.pull(watermark.lastPulledSequence);
        if (!envelope || !envelope.events || envelope.events.length === 0)
            return 0;
        let expected = watermark.lastPulledSequence + 1;
        for (const event of envelope.events) {
            const eventIdKey = `sync.processed_event.${event.id}`;
            const alreadyProcessed = await this.persistence.get(eventIdKey);
            if (alreadyProcessed) {
                this.metrics.orphanCount++;
                continue;
            }
            const eventSequence = event.metadata?.sequence ? parseInt(event.metadata.sequence, 10) : expected;
            if (eventSequence > expected) {
                this.orphanBuffer.buffer({ sequence: eventSequence, payload: event });
                this.metrics.updateOrphanCount(this.orphanBuffer.getBufferSize());
                continue;
            }
            await this.applyEvent(event, deviceId, tenantId);
            await this.persistence.set(eventIdKey, 'PROCESSED');
            await this.watermarkManager.advancePull(deviceId, tenantId, eventSequence);
            count++;
            expected = eventSequence + 1;
            const released = this.orphanBuffer.release(expected);
            for (const rel of released) {
                await this.applyEvent(rel.payload, deviceId, tenantId);
                const relEventIdKey = `sync.processed_event.${rel.payload.id}`;
                await this.persistence.set(relEventIdKey, 'PROCESSED');
                await this.watermarkManager.advancePull(deviceId, tenantId, rel.sequence);
                count++;
                expected = rel.sequence + 1;
            }
            this.metrics.updateOrphanCount(this.orphanBuffer.getBufferSize());
        }
        return count;
    }
    async applyEvent(event, deviceId, tenantId) {
        const aggregateType = event.aggregateType || event.metadata?.aggregateType || 'Unknown';
        const collection = {
            name: aggregateType.toLowerCase() + 's',
            aggregateType: aggregateType,
            version: 1
        };
        const local = typeof this.persistence.getById === 'function'
            ? await this.persistence.getById(collection, event.aggregateId)
            : await this.persistence.getEntity(collection.name, event.aggregateId);
        if (local && local.version >= event.payload.version) {
            const resolution = this.conflictResolver.resolve(event, local);
            if (resolution === 'APPLY_INBOUND') {
                if (typeof this.persistence.save === 'function') {
                    await this.persistence.save(collection, event.aggregateId, event.payload);
                }
                else {
                    await this.persistence.saveEntity(collection.name, event.payload);
                }
            }
            else if (resolution === 'DEFER') {
                if (typeof this.persistence.save === 'function') {
                    await this.persistence.save({ name: 'deferred_conflicts', aggregateType: 'Conflict', version: 1 }, event.id, { event, local });
                }
                else {
                    await this.persistence.saveEntity('deferred_conflicts', { id: event.id, event, local });
                }
            }
            else if (resolution === 'RETRY') {
                throw new Error("RETRY_SYNC: Conflict deferring for next retry cycle");
            }
        }
        else {
            if (typeof this.persistence.save === 'function') {
                await this.persistence.save(collection, event.aggregateId, event.payload);
            }
            else {
                await this.persistence.saveEntity(collection.name, event.payload);
            }
        }
    }
}
