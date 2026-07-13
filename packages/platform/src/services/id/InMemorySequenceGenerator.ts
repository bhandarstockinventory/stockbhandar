import { SequenceKey } from '@app/shared';
import { ISequenceGenerator } from './ISequenceGenerator';

export class InMemorySequenceGenerator implements ISequenceGenerator {
  private readonly sequences = new Map<string, number>();

  public async next(key: SequenceKey): Promise<number> {
    const current = this.sequences.get(key.value) || 0;
    const nextVal = current + 1;
    this.sequences.set(key.value, nextVal);
    return nextVal;
  }
}
