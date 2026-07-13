export interface ISearchService {
  index(indexName: string, id: string, document: unknown): Promise<void>;
  bulkIndex(indexName: string, documents: Array<{ id: string; doc: unknown }>): Promise<void>;
  remove(indexName: string, id: string): Promise<void>;
  bulkRemove(indexName: string, ids: string[]): Promise<void>;
  search<T>(indexName: string, query: string, options?: Record<string, unknown>): Promise<T[]>;
  rebuild(indexName: string): Promise<void>;
}
