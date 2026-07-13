import { ValueObject } from '@app/shared';

export type BoundedContextName = 'PROCUREMENT' | 'SALES' | 'INVENTORY' | 'MANUFACTURING' | 'POS';

export class DocumentOrigin extends ValueObject {
  constructor(
    public readonly boundedContext: BoundedContextName,
    public readonly documentType: string,
    public readonly documentId: string
  ) {
    super();
    if (!boundedContext) throw new Error('Bounded context name is required.');
    if (!documentType) throw new Error('Document type is required.');
    if (!documentId) throw new Error('Document ID is required.');
  }
}
