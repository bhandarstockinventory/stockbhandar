export interface CollectionDescriptor {
    readonly name: string;
    readonly aggregateType: string;
    readonly projection?: string;
    readonly version: number;
    readonly serializer?: string;
    readonly indexes?: string[];
}
