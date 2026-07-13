export interface SequentialEvent {
    readonly sequence: number;
    readonly payload: any;
}
export declare class OrphanBuffer {
    private bufferMap;
    buffer(event: SequentialEvent): void;
    release(expectedSequence: number): SequentialEvent[];
    getBufferSize(): number;
    clear(): void;
}
