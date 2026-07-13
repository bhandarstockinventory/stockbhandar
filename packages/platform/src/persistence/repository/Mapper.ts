export interface Mapper<T, S> {
  toDomain(raw: S): T;
  toPersistence(aggregate: T): S;
  readonly schemaVersion: number;
}
