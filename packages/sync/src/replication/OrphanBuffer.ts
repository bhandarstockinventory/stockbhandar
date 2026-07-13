export interface SequentialEvent {
  readonly sequence: number;
  readonly payload: any;
}

export class OrphanBuffer {
  private bufferMap = new Map<number, SequentialEvent>();

  public buffer(event: SequentialEvent): void {
    this.bufferMap.set(event.sequence, event);
  }

  public release(expectedSequence: number): SequentialEvent[] {
    const released: SequentialEvent[] = [];
    let current = expectedSequence;
    while (this.bufferMap.has(current)) {
      const event = this.bufferMap.get(current)!;
      released.push(event);
      this.bufferMap.delete(current);
      current++;
    }
    return released;
  }

  public getBufferSize(): number {
    return this.bufferMap.size;
  }

  public clear(): void {
    this.bufferMap.clear();
  }
}
