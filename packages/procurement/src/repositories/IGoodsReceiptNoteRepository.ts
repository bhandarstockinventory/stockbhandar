import { IRepository, Specification } from '@app/platform';
import { GoodsReceiptNote } from '../domain/GoodsReceiptNote';

export interface IGoodsReceiptNoteRepository extends IRepository<GoodsReceiptNote> {
  find(spec: Specification<GoodsReceiptNote>): Promise<GoodsReceiptNote[]>;
  findOne(spec: Specification<GoodsReceiptNote>): Promise<GoodsReceiptNote | null>;
}
