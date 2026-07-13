import { IEventStore, DomainEvent } from '@app/platform';
import { BaseProjection } from '@app/platform';

export interface ReplayContext {
  projectionName: string;
  lastServerSequence: number;
  lastDeviceSequence: number;
}

export interface ICheckpointStore {
  saveCheckpoint(context: ReplayContext): Promise<void>;
  getCheckpoint(projectionName: string): Promise<ReplayContext | null>;
}

export class ReplayEngine {
  constructor(
    private eventStore: IEventStore,
    private checkpointStore: ICheckpointStore
  ) {}

  async rebuildProjection(projection: BaseProjection): Promise<void> {
    await projection.rebuild(); // Tells projection to clear its tables

    const events = await this.eventStore.getAllEvents(0); // Fetch all from sequence 0
    let lastServerSequence = 0;
    let lastDeviceSequence = 0;

    for (const event of events) {
      try {
        await projection.handle(event);
        lastServerSequence = event.metadata.serverSequence || lastServerSequence;
        lastDeviceSequence = event.metadata.deviceSequence || lastDeviceSequence;

        // Save progress periodically (e.g. every 1000 events)
        // This ensures if replay crashes, it can resume from checkpoint
        await this.checkpointStore.saveCheckpoint({
          projectionName: projection.name,
          lastServerSequence,
          lastDeviceSequence
        });
      } catch (err) {
        console.error(`[ReplayEngine] Failed to replay event ${event.metadata.eventId} for projection ${projection.name}`, err);
        throw err; // Stop replay on failure to avoid corruption
      }
    }
  }
}
