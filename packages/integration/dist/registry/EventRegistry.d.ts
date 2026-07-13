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
export declare class EventRegistry {
    private static entries;
    static register(entry: EventRegistryEntry): void;
    static getEntry(eventName: string): EventRegistryEntry | null;
    static getAllEntries(): EventRegistryEntry[];
}
