import { ValueObject } from '@app/shared';
export type BoundedContextName = 'PROCUREMENT' | 'SALES' | 'INVENTORY' | 'MANUFACTURING' | 'POS';
export declare class DocumentOrigin extends ValueObject {
    readonly boundedContext: BoundedContextName;
    readonly documentType: string;
    readonly documentId: string;
    constructor(boundedContext: BoundedContextName, documentType: string, documentId: string);
}
//# sourceMappingURL=DocumentOrigin.d.ts.map