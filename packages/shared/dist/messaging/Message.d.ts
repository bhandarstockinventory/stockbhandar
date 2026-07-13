export type Metadata = Readonly<Record<string, unknown>>;
export interface Message {
    readonly id?: string;
    readonly timestamp?: Date;
    readonly metadata?: Metadata;
}
