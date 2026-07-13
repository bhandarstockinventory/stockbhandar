export interface EventRegistryEntry {
  readonly eventName: string;
  readonly producer: string;
  readonly consumers: string[];
  readonly schemaVersion: number;
  readonly introducedIn: string;
  readonly deprecated: boolean;
  readonly replacementEvent: string | null;
  readonly retention: string;
  readonly orderingRequired: boolean;
  readonly idempotent: boolean;
  readonly documentationUrl: string;
}

export class EventRegistry {
  private static entries = new Map<string, EventRegistryEntry>();

  public static register(entry: EventRegistryEntry): void {
    this.entries.set(entry.eventName, entry);
  }

  public static getEntry(eventName: string): EventRegistryEntry | null {
    return this.entries.get(eventName) || null;
  }

  public static getAllEntries(): EventRegistryEntry[] {
    return Array.from(this.entries.values());
  }
}

// Register default integration events
EventRegistry.register({
  eventName: 'GoodsReceiptCompletedIntegrationEvent',
  producer: 'procurement',
  consumers: ['inventory'],
  schemaVersion: 1,
  introducedIn: 'v2.0.0',
  deprecated: false,
  replacementEvent: null,
  retention: 'Infinite',
  orderingRequired: true,
  idempotent: true,
  documentationUrl: 'https://docs.retailos.com/events/procurement/GoodsReceiptCompletedIntegrationEvent'
});
