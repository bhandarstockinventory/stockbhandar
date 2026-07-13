import { SequenceKey } from '@app/shared';

export interface ISequenceGenerator {
  next(key: SequenceKey): Promise<number>;
}
