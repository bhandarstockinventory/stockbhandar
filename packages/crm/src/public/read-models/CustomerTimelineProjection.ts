import { BaseProjection, DomainEvent } from '@app/platform';

export interface TimelineEntry {
  id: string;
  timestamp: number;
  type: 'NOTE' | 'SALE' | 'RETURN' | 'PROFILE_UPDATE' | 'LOYALTY_AWARD';
  title: string;
  description: string;
  metadata?: any;
}

export class CustomerTimelineProjection extends BaseProjection {
  // Map of customerId -> TimelineEntry[]
  private view: Map<string, TimelineEntry[]> = new Map();

  constructor() {
    super('CustomerTimelineProjection');
  }

  async handle(event: DomainEvent): Promise<void> {
    const customerId = event.metadata?.aggregateId || (event as any).aggregateId; // assuming event is scoped to customer
    if (!this.view.has(customerId)) {
      this.view.set(customerId, []);
    }
    
    const timeline = this.view.get(customerId)!;
    
    if (event.type === 'CustomerNoteAdded') {
      timeline.unshift({
        id: event.metadata?.eventId || (event as any).id,
        timestamp: event.metadata?.timestamp || (event as any).timestamp || Date.now(),
        type: 'NOTE',
        title: 'Note Added',
        description: (event.payload as any).content
      });
    }

    if (event.type === 'CustomerProfileUpdated') {
      timeline.unshift({
        id: event.metadata?.eventId || (event as any).id,
        timestamp: event.metadata?.timestamp || (event as any).timestamp || Date.now(),
        type: 'PROFILE_UPDATE',
        title: 'Profile Updated',
        description: 'Customer information was updated.'
      });
    }
  }

  async rebuild(): Promise<void> {
    this.view.clear();
  }

  getTimeline(customerId: string): TimelineEntry[] {
    return this.view.get(customerId) || [];
  }
}
